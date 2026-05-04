// src/database/entities/product.entity.ts
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    OneToMany,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import { Category } from './category.entity';
import { ProductImage } from './product_images.entity';

@Entity('products')
export class Product extends BaseEntity {
    @PrimaryGeneratedColumn()
    id!: number;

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

    @OneToMany(() => ProductImage, image => image.product)
    images!: ProductImage[];
}