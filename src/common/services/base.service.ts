import { Repository, ObjectLiteral } from 'typeorm';
import { IBaseEntity } from '../interfaces/base-entity.interface';

export class BaseService<T extends ObjectLiteral & IBaseEntity> {
  constructor(protected readonly repo: Repository<T>) {}

  async softDelete(entity: T) {
    entity.status = 0;
    entity.deletedAt = new Date();

    await this.repo.save(entity);

    return {
      message: 'Eliminado correctamente',
    };
  }
}