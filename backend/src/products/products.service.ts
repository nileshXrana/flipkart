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

    let products = await this.productRepository.find({
      relations: {
        images: true,
        category: true,
        seller: { sellerProfile: true },
        variants: true,
      },
      order: { createdAt: 'DESC' },
    });

    if (status) {
      products = products.filter((product) => product.status === status);
    }
    if (categoryId) {
      products = products.filter(
        (product) => product.categoryId === categoryId,
      );
    }
    if (sellerId) {
      products = products.filter((product) => product.sellerId === sellerId);
    }
    if (search) {
      products = products.filter((product) => {
        return (
          product.title.toLowerCase().includes(search.toLowerCase()) ||
          product.description.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    // add product name and description to each product variant in the response
    let variants = await this.productVariantRepository.find({
      relations: {
        product: true,
      },
      order: { createdAt: 'DESC' },
    });

    if (search) {
      variants = variants.filter((variant) => {
        return (
          variant.product.title.toLowerCase().includes(search.toLowerCase()) ||
          variant.product.description
            .toLowerCase()
            .includes(search.toLowerCase())
        );
      });
    }

    let allProducts = [...products, ...variants];
    const skip = (page - 1) * limit;
    allProducts = allProducts.slice(skip, skip + limit);
    // console.log(allProducts);

    return {
      data: allProducts,
      meta: {
        total: allProducts.length,
        page,
        limit,
        totalPages: Math.ceil(allProducts.length / limit),
      },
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

    const variant = await this.productVariantRepository.findOne({
      where: { id },
      relations: {
        product: {
          images: true,
          category: true,
          seller: { sellerProfile: true },
          variants: true,
          reviews: { user: { customerProfile: true } },
        },
      },
    });

    if (!product && !variant) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return product || variant;
  }

  async update(id: string, data: any) {
    // const product = await this.findOne(id);
    // Object.assign(product, {
    //   categoryId: data.categoryId,
    //   title: data.title,
    //   description: data.description,
    //   price: data.price,
    //   stockQuantity: data.stockQuantity,
    //   status: data.status,
    // });
    // await this.productRepository.save(product);

    // if (data.images) {
    //   await this.productImageRepository.delete({ productId: id });
    //   const imgEntities = data.images.map((url: string, index: number) => {
    //     return this.productImageRepository.create({
    //       productId: id,
    //       imageUrl: url,
    //       sortOrder: index + 1,
    //       isPrimary: index === 0,
    //     });
    //   });
    //   await this.productImageRepository.save(imgEntities);
    // }
    // return this.findOne(id);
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
