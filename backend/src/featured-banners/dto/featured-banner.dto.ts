import {
  IsString,
  IsNotEmpty,
} from 'class-validator';

export class FeaturedBannerDto {
 
    @IsNotEmpty()
    @IsString({ each: true })
    images!: string[];

    @IsNotEmpty()
    @IsString()
    redirectUrl!: string;
    
}
