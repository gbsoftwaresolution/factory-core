import { Controller, Get, Req } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { Request } from 'express';
import type { RequestUser } from '../auth/jwt.types';

@Controller('me')
export class MeController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getMe(@Req() req: Request) {
    const user = req.user as RequestUser;

    const [userData, tenantData] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: user.userId },
        select: { email: true, fullName: true },
      }),
      this.prisma.tenant.findUnique({
        where: { id: user.tenantId },
        select: { name: true, slug: true },
      }),
    ]);

    return {
      userId: user.userId,
      tenantId: user.tenantId,
      role: user.role,
      user: {
        email: userData?.email ?? null,
        fullName: userData?.fullName ?? null,
      },
      tenant: {
        name: tenantData?.name ?? null,
        slug: tenantData?.slug ?? null,
      },
    };
  }
}
