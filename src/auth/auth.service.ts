import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const adminUser = this.configService.get<string>('ADMIN_USER');
    const adminPass = this.configService.get<string>('ADMIN_PASS');

    if (dto.username !== adminUser || dto.password !== adminPass) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: dto.username, username: dto.username };
    const accessToken = await this.jwtService.signAsync(payload);

    return { accessToken };
  }
}
