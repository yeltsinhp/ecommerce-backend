// auth.service.ts
import {
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async register(email: string, password: string) {
        const existing = await this.usersService.findByEmail(email);

        if (existing) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        // 🔥 AQUÍ VA EL HASH
        const SALT_ROUNDS = 10;
        const hashed = await bcrypt.hash(password, SALT_ROUNDS);

        const user = await this.usersService.create({
            email,
            password: hashed,
            role: Role.CUSTOMER,
        });

        return this.generateToken(user);
    }

    async login(email: string, password: string) {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        return this.generateToken(user);
    }

    generateToken(user: any) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        };
    }
}