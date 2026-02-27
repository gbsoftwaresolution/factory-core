// src/auth/auth.service.ts
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';

type Tokens = { accessToken: string; refreshToken: string };

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private async hash(value: string) {
    const saltRounds = 12;
    return bcrypt.hash(value, saltRounds);
  }

  private async verifyHash(value: string, hash: string) {
    return bcrypt.compare(value, hash);
  }

  private signAccessToken(payload: { sub: string; tenantId: string; role: Role }) {
    return this.jwt.signAsync({
      sub: payload.sub,
      tenantId: payload.tenantId,
      role: payload.role,
    });
  }


  private newRefreshSecret(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  }

  private formatRefreshToken(tokenId: string, secret: string): string {
    return `rt_${tokenId}.${secret}`;
  }

  private parseRefreshToken(token: string): { tokenId: string; secret: string } {
    if (!token.startsWith('rt_')) throw new UnauthorizedException('Invalid refresh token');
    const raw = token.slice(3);
    const dot = raw.indexOf('.');
    if (dot <= 0) throw new UnauthorizedException('Invalid refresh token');
    return { tokenId: raw.slice(0, dot), secret: raw.slice(dot + 1) };
  }

  private async issueTokensAndStoreRefresh(input: { userId: string; tenantId: string; role: Role }): Promise<Tokens> {
    const accessToken = await this.signAccessToken({ sub: input.userId, tenantId: input.tenantId, role: input.role });

    const secret = this.newRefreshSecret();
    const secretHash = await this.hash(secret);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);

    const row = await this.prisma.refreshToken.create({
      data: { userId: input.userId, tokenHash: secretHash, expiresAt },
      select: { id: true },
    });

    return { accessToken, refreshToken: this.formatRefreshToken(row.id, secret) };
  }

  async register(input: {
    email: string;
    password: string;
    fullName?: string;
    tenantName: string;
    tenantSlug: string;
  }): Promise<{ userId: string; tenantId: string; role: Role } & Tokens> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new BadRequestException('Email already registered');

    const slugExisting = await this.prisma.tenant.findUnique({ where: { slug: input.tenantSlug } });
    if (slugExisting) throw new BadRequestException('Tenant slug already taken');

    const passwordHash = await this.hash(input.password);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({ data: { name: input.tenantName, slug: input.tenantSlug } });
      const user = await tx.user.create({
        data: { email: input.email, passwordHash, fullName: input.fullName ?? null },
      });
      const membership = await tx.membership.create({
        data: { tenantId: tenant.id, userId: user.id, role: Role.OWNER },
      });

      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          action: 'AUTH_REGISTER',
          entity: 'User',
          entityId: user.id,
          meta: { email: input.email, role: membership.role },
        },
      });

      return { tenant, user, membership };
    });

    const tokens = await this.issueTokensAndStoreRefresh({
      userId: result.user.id,
      tenantId: result.tenant.id,
      role: result.membership.role,
    });

    return { userId: result.user.id, tenantId: result.tenant.id, role: result.membership.role, ...tokens };
  }

  async login(input: { email: string; password: string }): Promise<{ userId: string; tenantId: string; role: Role } & Tokens> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await this.verifyHash(input.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const membership = await this.prisma.membership.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) throw new UnauthorizedException('No tenant membership');

    await this.prisma.auditLog.create({
      data: { tenantId: membership.tenantId, userId: user.id, action: 'AUTH_LOGIN', entity: 'User', entityId: user.id },
    });

    const tokens = await this.issueTokensAndStoreRefresh({
      userId: user.id,
      tenantId: membership.tenantId,
      role: membership.role,
    });

    return { userId: user.id, tenantId: membership.tenantId, role: membership.role, ...tokens };
  }

  async refresh(refreshTokenPlain: string): Promise<{ userId: string; tenantId: string; role: Role } & Tokens> {
    const { tokenId, secret } = this.parseRefreshToken(refreshTokenPlain);

    const stored = await this.prisma.refreshToken.findUnique({ where: { id: tokenId } });
    if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const ok = await this.verifyHash(secret, stored.tokenHash);
    if (!ok) throw new UnauthorizedException('Invalid refresh token');

    const membership = await this.prisma.membership.findFirst({
      where: { userId: stored.userId },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) throw new UnauthorizedException('No tenant membership');

    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

    await this.prisma.auditLog.create({
      data: {
        tenantId: membership.tenantId,
        userId: stored.userId,
        action: 'AUTH_REFRESH',
        entity: 'RefreshToken',
        entityId: stored.id,
      },
    });

    const tokensNew = await this.issueTokensAndStoreRefresh({
      userId: stored.userId,
      tenantId: membership.tenantId,
      role: membership.role,
    });

    return { userId: stored.userId, tenantId: membership.tenantId, role: membership.role, ...tokensNew };
  }

  async logout(refreshTokenPlain: string): Promise<{ ok: true }> {
    try {
      const { tokenId, secret } = this.parseRefreshToken(refreshTokenPlain);

      const stored = await this.prisma.refreshToken.findUnique({ where: { id: tokenId } });
      if (!stored || stored.revokedAt) return { ok: true };

      const ok = await this.verifyHash(secret, stored.tokenHash);
      if (!ok) return { ok: true };

      // Get tenantId from membership
      const membership = await this.prisma.membership.findFirst({
        where: { userId: stored.userId },
        orderBy: { createdAt: 'asc' },
      });

      await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

      // Audit log for successful logout
      try {
        await this.prisma.auditLog.create({
          data: {
            tenantId: membership?.tenantId ?? null,
            userId: stored.userId,
            action: 'AUTH_LOGOUT',
            entity: 'RefreshToken',
            entityId: tokenId,
          },
        });
      } catch (e) {
        // Optional: log to console or logger
      }
      return { ok: true };
    } catch {
      return { ok: true };
    }
  }
}
