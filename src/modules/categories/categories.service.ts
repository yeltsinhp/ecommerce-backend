import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/database/entities/category.entity';
import { IsNull, Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { BaseService } from 'src/common/services/base.service';

@Injectable()
export class CategoriesService extends BaseService<Category> {
    constructor(
        @InjectRepository(Category)
        repo: Repository<Category>,
    ) { super(repo); }

    create(dto: CreateCategoryDto) {
        return this.repo.save(this.repo.create(dto));
    }

    findAll() {
        return this.repo.find({
            where: { status: 1, deletedAt: IsNull() },
        });
    }

    async findOne(id: number) {
        const category = await this.repo.findOne({
            where: { id, status: 1, deletedAt: IsNull() },
        });

        if (!category) throw new NotFoundException('Categoría no encontrada');

        return category;
    }

    async update(id: number, dto: UpdateCategoryDto) {
        const category = await this.findOne(id);

        Object.assign(category, dto);

        return this.repo.save(category);
    }

    async remove(id: number) {
        const category = await this.findOne(id);

        return this.softDelete(category);
    }
}
