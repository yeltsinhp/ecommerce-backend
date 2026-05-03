import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/database/entities/product.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]), // 🔥 CLAVE
  ],
  providers: [ProductsService],
  controllers: [ProductsController]
})
export class ProductsModule {}
