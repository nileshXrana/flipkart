import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { Wishlist } from './entities/wishlist.entity';
import { ProductVariant } from './entities/product-variant.entity';
import { ProductReview } from './entities/product-review.entity';
import CreateProductDto from './dto/create-product.dto';
import { ProductStatusEnum } from 'src/common/enums/erd.enums';
import ProductVariantDto from './dto/product-variant.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,
    @InjectRepository(Wishlist)
    private readonly wishlistRepository: Repository<Wishlist>,
    @InjectRepository(ProductVariant)
    private readonly productVariantRepository: Repository<ProductVariant>,
    @InjectRepository(ProductReview)
    private readonly productReviewRepository: Repository<ProductReview>,
  ) {}

  async create(Product: CreateProductDto) {
    const product = this.productRepository.create({
      sellerId: Product.sellerId,
      categoryId: Product.categoryId,
      title: Product.title,
      description: Product.description,
      price: Product.price,
      stockQuantity: Product.stockQuantity || 0,
      status: Product.status || ProductStatusEnum.DRAFT,
      attributes: Product.attributes,
    });
    await this.productRepository.save(product);

    if (Product.images && Product.images.length > 0) {
      const imgEntities = Product.images.map((url: string, index: number) => {
        return this.productImageRepository.create({
          productId: product.id,
          imageUrl: url,
          sortOrder: index + 1,
          isPrimary: index === 0,
        });
      });
      await this.productImageRepository.save(imgEntities);
    }

    if (Product.variants && Product.variants.length > 0) {
      const variantEntities = Product.variants.map(
        (variant: ProductVariantDto) => {
          return this.productVariantRepository.create({
            productId: product.id,
            price: variant.price,
            stockQuantity: variant.stockQuantity,
            attributes: variant.attributes || null,
            images: variant.images || null,
          });
        },
      );
      await this.productVariantRepository.save(variantEntities);
    }

    return this.findOne(product.id);
  }

  async findAll(query: any) {
    const {
      search,
      categoryId,
      sellerId,
      status,
      page = 1,
      limit = 20,
    } = query;
    const skip = (page - 1) * limit;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.seller', 'seller')
      .skip(skip)
      .take(limit)
      .orderBy('product.createdAt', 'DESC');

    if (status) {
      qb.andWhere('product.status = :status', { status });
    }
    if (categoryId) {
      qb.andWhere('product.categoryId = :categoryId', { categoryId });
    }
    if (sellerId) {
      qb.andWhere('product.sellerId = :sellerId', { sellerId });
    }
    if (search) {
      qb.andWhere(
        '(product.title ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: {
        images: true,
        category: true,
        seller: { sellerProfile: true },
        variants: true,
        reviews: { user: { customerProfile: true } },
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, data: any) {
    const product = await this.findOne(id);
    Object.assign(product, {
      categoryId: data.categoryId,
      title: data.title,
      description: data.description,
      price: data.price,
      stockQuantity: data.stockQuantity,
      status: data.status,
    });
    await this.productRepository.save(product);

    if (data.images) {
      await this.productImageRepository.delete({ productId: id });
      const imgEntities = data.images.map((url: string, index: number) => {
        return this.productImageRepository.create({
          productId: id,
          imageUrl: url,
          sortOrder: index + 1,
          isPrimary: index === 0,
        });
      });
      await this.productImageRepository.save(imgEntities);
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.productRepository.delete(id);
    return { success: true };
  }

  async addToWishlist(userId: string, productId: string) {
    const existing = await this.wishlistRepository.findOne({
      where: { userId, productId },
    });
    if (existing) return existing;
    const wishlist = this.wishlistRepository.create({ userId, productId });
    return await this.wishlistRepository.save(wishlist);
  }

  async removeFromWishlist(userId: string, productId: string) {
    await this.wishlistRepository.delete({ userId, productId });
    return { success: true };
  }

  async getWishlist(userId: string) {
    return await this.wishlistRepository.find({
      where: { userId },
      relations: { product: { images: true } },
    });
  }

  async createReview(productId: string, userId: string, data: any) {
    const review = this.productReviewRepository.create({
      productId,
      userId,
      orderId: data.orderId,
      rating: Number(data.rating),
      comment: data.comment,
    });
    return await this.productReviewRepository.save(review);
  }

  async findReviews(productId: string) {
    return await this.productReviewRepository.find({
      where: { productId },
      relations: { user: { customerProfile: true } },
      order: { createdAt: 'DESC' },
    });
  }
}
