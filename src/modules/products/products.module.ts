import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/database/entities/product.entity';
import { UploadsModule } from 'src/uploads/uploads.module';
import { ProductImage } from 'src/database/entities/product_images.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductImage]), // 🔥 CLAVE
    UploadsModule
  ],
  providers: [ProductsService],
  controllers: [ProductsController]
})
export class ProductsModule { }
