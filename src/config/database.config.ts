// src/config/database.config.ts
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
    config: ConfigService,
): TypeOrmModuleOptions => ({
    type: 'postgres',

    host: config.get<string>('DB_HOST'),
    port: Number(config.get<number>('DB_PORT')),
    username: config.get<string>('DB_USERNAME'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME'),

    autoLoadEntities: true,

    // MVP only
    synchronize: false,

    logging: true,

    // 🔥 CLAVE PARA CLOUD DB
    ssl: {
        rejectUnauthorized: false,
    },
});