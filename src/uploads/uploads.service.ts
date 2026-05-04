// uploads/uploads.service.ts
import { Injectable } from '@nestjs/common';
import { StorageProvider } from './interfaces/storage.interface';
import { LocalStorageStrategy } from './strategies/local.strategy';
import { S3StorageStrategy } from './strategies/s3.strategy';

@Injectable()
export class UploadsService {
    private provider: StorageProvider;

    constructor(
        private local: LocalStorageStrategy,
        private s3: S3StorageStrategy,
    ) {
        const driver = process.env.STORAGE_DRIVER || 'local';

        this.provider = driver === 's3' ? this.s3 : this.local;
    }

    upload(file: Express.Multer.File, folder: string) {
        return this.provider.upload(file, folder);
    }
}