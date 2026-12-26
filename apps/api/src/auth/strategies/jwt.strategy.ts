import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Injectable, UnauthorizedException } from '@nestjs/common';

import { RevokedToken } from '../schemas/revoked-token.schema.js';
import { JwtPayload } from '../types/authenticated-user.js';
import { UserRole } from '../../users/schemas/user.schema.js';
import { getJwtSecret } from '../jwt-secret.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectModel(RevokedToken.name)
    private readonly revokedTokenModel: Model<RevokedToken>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(configService),
    });
  }

  async validate(payload: JwtPayload) {
    if (
      !payload.sub ||
      !payload.jti ||
      !payload.email ||
      !payload.exp ||
      !Object.values(UserRole).includes(payload.role)
    ) {
      throw new UnauthorizedException('Invalid access token');
    }

    const revoked = await this.revokedTokenModel.exists({ jti: payload.jti });
    if (revoked) {
      throw new UnauthorizedException('Access token has been revoked');
    }

    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
