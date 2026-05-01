// users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private repo: Repository<User>,
    ) { }

    findByEmail(email: string) {
        return this.repo
            .createQueryBuilder('user')
            .addSelect('user.password') // 🔥 CLAVE
            .where('user.email = :email', { email })
            .andWhere('user.deleted_at IS NULL')
            .andWhere('user.status = 1')
            .getOne();
    }

    create(user: Partial<User>) {
        return this.repo.save(this.repo.create(user));
    }

    findById(id: string) {
        return this.repo.findOne({
            where: { id, deletedAt: IsNull(), status: 1 },
        });
    }
}