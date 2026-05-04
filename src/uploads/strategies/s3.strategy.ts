// uploads/strategies/s3.strategy.ts
import { StorageProvider } from '../interfaces/storage.interface';
import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuid } from 'uuid';

@Injectable()
export class S3StorageStrategy implements StorageProvider {
    private s3 = new S3Client({
        region: process.env.AWS_REGION,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY!,
            secretAccessKey: process.env.AWS_SECRET_KEY!,
        },
    });

    async upload(file: Express.Multer.File, folder: string): Promise<string> {
        const fileName = `${folder}/${uuid()}-${file.originalname}`;

        await this.s3.send(
            new PutObjectCommand({
                Bucket: process.env.AWS_BUCKET!,
                Key: fileName,
                Body: file.buffer,
                ContentType: file.mimetype,
            }),
        );

        return `https://${process.env.AWS_BUCKET}.s3.amazonaws.com/${fileName}`;
    }
}