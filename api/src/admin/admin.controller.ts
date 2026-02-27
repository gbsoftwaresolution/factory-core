import { Controller, Get, Req } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { Roles as RoleConsts } from '../auth/roles';
import { PrismaService } from '../prisma.service';
import type { RequestUser } from '../auth/jwt.types';

@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stats')
  @Roles(RoleConsts.OWNER, RoleConsts.ADMIN)
  async getStats(@Req() req: Request & { user: RequestUser }) {
    const tenantId = req.user.tenantId;

    // a) membersInTenant = count of memberships in this tenant
    const membersInTenant = await this.prisma.membership.count({
      where: { tenantId },
    });

    // b) usersInTenant = distinct users with Membership in this tenant
    const members = await this.prisma.membership.findMany({
      where: { tenantId },
      select: { userId: true },
      distinct: ['userId'],
    });
    const usersInTenant = members.length;

    // c) refreshTokensActive = count RefreshToken where revokedAt null
    //    and expiresAt > now AND userId IN (distinct members of this tenant)
    const memberUserIds = members.map((m) => m.userId);

    const refreshTokensActive = await this.prisma.refreshToken.count({
      where: {
        userId: { in: memberUserIds },
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    return {
      tenantId,
      totals: {
        usersInTenant,
        membersInTenant,
        refreshTokensActive,
      },
    };
  }
}
