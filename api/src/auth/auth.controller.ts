// src/auth/auth.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '../auth/public.decorator';
import { AuthService } from './auth.service';
import { LoginSchema, RefreshSchema, RegisterSchema } from './auth.dto';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  async register(@Body() body: unknown) {
    const dto = RegisterSchema.parse(body);
    return this.auth.register(dto);
  }

  @Post('login')
  async login(@Body() body: unknown) {
    const dto = LoginSchema.parse(body);
    return this.auth.login(dto);
  }

  @Post('refresh')
  async refresh(@Body() body: unknown) {
    const dto = RefreshSchema.parse(body);
    return this.auth.refresh(dto.refreshToken);
  }

  @Post('logout')
  async logout(@Body() body: unknown) {
    const dto = RefreshSchema.parse(body);
    return this.auth.logout(dto.refreshToken);
  }
}
