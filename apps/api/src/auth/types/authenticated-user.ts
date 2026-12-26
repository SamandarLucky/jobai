import { UserRole } from '../../users/schemas/user.schema.js';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  jti: string;
  exp: number;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  jti: string;
  exp: number;
}
