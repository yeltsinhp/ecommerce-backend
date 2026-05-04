// src/common/utils/file-upload.util.ts
import { BadRequestException } from '@nestjs/common';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const imageFileFilter = (
    req: any,
    file: Express.Multer.File,
    cb: Function,
) => {
    const allowedMimeTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(
            new BadRequestException('Formato no permitido'),
            false,
        );
    }

    cb(null, true);
};