import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/database/entities/product.entity';
import { IsNull, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { BaseService } from 'src/common/services/base.service';

@Injectable()
export class ProductsService extends BaseService<Product> {
    constructor(
        @InjectRepository(Product)
        repo: Repository<Product>,
    ) { super(repo); }

    create(dto: CreateProductDto) {
        return this.repo.save(this.repo.create(dto));
    }

    async findAll(query: any) {
        const page = Number(query.page ?? 1);
        const limit = Number(query.limit ?? 10);

        const qb = this.repo
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .where('product.deleted_at IS NULL')
            .andWhere('product.status = 1');

        if (query.search) {
            qb.andWhere('product.name ILIKE :search', {
                search: `%${query.search}%`,
            });
        }

        if (query.categoryId) {
            qb.andWhere('product.category_id = :categoryId', {
                categoryId: query.categoryId,
            });
        }

        if (query.minPrice) {
            qb.andWhere('product.price >= :minPrice', {
                minPrice: Number(query.minPrice),
            });
        }

        if (query.maxPrice) {
            qb.andWhere('product.price <= :maxPrice', {
                maxPrice: Number(query.maxPrice),
            });
        }

        const [items, total] = await qb
            .orderBy('product.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id: string) {
        const product = await this.repo.findOne({
            where: { id, status: 1, deletedAt: IsNull() },
            relations: { category: true },
        });

        if (!product) throw new NotFoundException();
        return product;
    }

    async update(id: string, dto: UpdateProductDto) {
        const product = await this.findOne(id);

        Object.assign(product, dto);

        return this.repo.save(product);
    }

    async remove(id: string) {
        const product = await this.findOne(id);

        return this.softDelete(product);
    }
}
