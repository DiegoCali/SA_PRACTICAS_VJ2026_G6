import { Repository } from 'typeorm';
import { User } from '../user.entity';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private usersRepository;
    private jwtService;
    constructor(usersRepository: Repository<User>, jwtService: JwtService);
    register(registerAuthDto: RegisterAuthDto): Promise<User>;
    login(loginAuthDto: LoginAuthDto): Promise<{
        access_token: string;
    }>;
}
