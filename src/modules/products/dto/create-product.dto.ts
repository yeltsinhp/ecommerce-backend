// products/dto/create-product.dto.ts
import {
    IsString,
    IsOptional,
    IsNumber,
    IsInt,
    IsUUID,
    Min,
} from 'class-validator';

export class CreateProductDto {
    @IsString()
    name!: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNumber()
    @Min(0)
    price!: number;

    @IsInt()
    @Min(0)
    stock!: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    categoryId?: number;
}