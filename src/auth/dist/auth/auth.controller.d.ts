import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerAuthDto: RegisterAuthDto): Promise<import("../user.entity").User>;
    login(loginAuthDto: LoginAuthDto): Promise<{
        access_token: string;
    }>;
    getProfile(req: any): any;
}
