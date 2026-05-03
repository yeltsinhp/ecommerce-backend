// src/database/entities/product.entity.ts
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import { Category } from './category.entity';

@Entity('products')
export class Product extends BaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ type: 'numeric', precision: 10, scale: 2 })
    price!: number;

    @Column({ type: 'int', default: 0 })
    stock!: number;

    @Column({ name: 'category_id', nullable: true })
    categoryId?: number;

    @ManyToOne(() => Category)
    @JoinColumn({ name: 'category_id' })
    category?: Category;
}