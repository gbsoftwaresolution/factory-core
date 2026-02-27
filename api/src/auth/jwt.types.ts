import type { Role } from './roles';

export type JwtPayload = {
  sub: string;        // userId
  tenantId: string;
  role: Role;
  iat?: number;
  exp?: number;
};

export type RequestUser = {
  userId: string;
  tenantId: string;
  role: Role;
};
