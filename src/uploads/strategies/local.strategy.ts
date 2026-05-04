// uploads/strategies/local.strategy.ts
import { StorageProvider } from '../interfaces/storage.interface';
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuid } from 'uuid';

@Injectable()
export class LocalStorageStrategy implements StorageProvider {
    async upload(file: Express.Multer.File, folder: string): Promise<string> {
        const uploadPath = path.join(process.cwd(), 'uploads', folder);

        // crear carpeta si no existe
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        const fileName = `${uuid()}-${file.originalname}`;
        const filePath = path.join(uploadPath, fileName);

        fs.writeFileSync(filePath, file.buffer);

        return `/uploads/${folder}/${fileName}`;
    }
}