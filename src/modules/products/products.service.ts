import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/database/entities/product.entity';
import { IsNull, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { BaseService } from 'src/common/services/base.service';
import { UploadsService } from 'src/uploads/uploads.service';
import { ProductImage } from 'src/database/entities/product_images.entity';

@Injectable()
export class ProductsService extends BaseService<Product> {
    constructor(
        @InjectRepository(Product)
        repo: Repository<Product>,

        @InjectRepository(ProductImage)
        private imageRepo: Repository<ProductImage>,

        private uploadsService: UploadsService
    ) { super(repo); this.baseService = new BaseService(this.imageRepo); }

    private baseService: BaseService<ProductImage>;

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
    async findOne(id: number) {
        const product = await this.repo.findOne({
            where: { id, status: 1, deletedAt: IsNull() },
            relations: { category: true },
        });

        if (!product) throw new NotFoundException();
        return product;
    }

    async update(id: number, dto: UpdateProductDto) {
        const product = await this.findOne(id);

        Object.assign(product, dto);

        return this.repo.save(product);
    }

    async remove(id: number) {
        const product = await this.findOne(id);

        return this.softDelete(product);
    }

    async addImage(productId: number, file: Express.Multer.File) {
        const product = await this.findOne(productId);

        const url = await this.uploadsService.upload(file, 'products');

        const existingMain = await this.imageRepo.findOne({
            where: { productId, isMain: true },
        });

        const image = this.imageRepo.create({
            productId,
            url,
            isMain: !existingMain,
        });

        return this.imageRepo.save(image);
    }

    async getImages(productId: number) {
        return this.imageRepo.find({
            where: { productId, deletedAt: IsNull(), status: 1 },
            order: { isMain: 'DESC', createdAt: 'ASC' },
        });
    }

    async setMainImage(productId: number, imageId: number) {
        // validar que la imagen pertenece al producto
        const image = await this.imageRepo.findOne({
            where: { id: imageId, productId },
        });

        if (!image) {
            throw new NotFoundException('Imagen no encontrada para este producto');
        }

        // quitar principal actual
        await this.imageRepo.update(
            { productId, isMain: true },
            { isMain: false },
        );

        // poner nueva
        image.isMain = true;
        await this.imageRepo.save(image);

        return { message: 'Imagen principal actualizada' };
    }

    async removeImage(imageId: number) {
        const image = await this.imageRepo.findOne({
            where: { id: imageId, deletedAt: IsNull() },
        });

        if (!image) {
            throw new NotFoundException('Imagen no encontrada');
        }

        const productId = image.productId;
        const wasMain = image.isMain;

        // 🔥 usar helper
        await this.baseService.softDelete(image);

        // 🔥 si era la principal → asignar otra
        if (wasMain) {
            const nextImage = await this.imageRepo.findOne({
                where: {
                    productId,
                    deletedAt: IsNull(),
                    status: 1,
                },
                order: { createdAt: 'ASC' },
            });

            if (nextImage) {
                nextImage.isMain = true;
                await this.imageRepo.save(nextImage);
            }
        }

        return { message: 'Imagen eliminada correctamente' };
    }
}
