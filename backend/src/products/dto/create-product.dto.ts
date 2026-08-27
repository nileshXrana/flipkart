import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import ProductVariantDto from './product-variant.dto';
import { ProductStatusEnum } from 'src/common/enums/erd.enums';

export default class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNumber()
  @IsNotEmpty()
  price!: number;

  @IsNumber()
  @IsNotEmpty()
  stockQuantity!: number;

  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @IsString()
  @IsNotEmpty()
  status!: ProductStatusEnum;

  @IsString()
  @IsNotEmpty()
  sellerId!: string;

  @IsOptional()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  attributes?: { key: string; value: string }[];

  @IsOptional()
  variants?: ProductVariantDto[];
}
