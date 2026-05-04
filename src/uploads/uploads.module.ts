// uploads/uploads.module.ts
import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { LocalStorageStrategy } from './strategies/local.strategy';
import { S3StorageStrategy } from './strategies/s3.strategy';

@Module({
    providers: [
        UploadsService,
        LocalStorageStrategy,
        S3StorageStrategy,
    ],
    exports: [UploadsService],
})
export class UploadsModule { }