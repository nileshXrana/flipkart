import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export default class ProductVariantDto {

  @IsNotEmpty()
  @IsString()
  productId!: string;

  @IsNumber()
  @IsNotEmpty()
  price!: number;

  @IsNumber()
  @IsNotEmpty()
  stockQuantity!: number;

  @IsOptional()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  attributes?: { key: string; value: string }[];
}