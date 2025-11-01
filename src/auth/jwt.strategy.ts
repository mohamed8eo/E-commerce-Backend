import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';
import 'dotenv/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
      ignoreExpiration: false, // Ensure token expiration is checked
    });
  }

  /**
   * Validate the JWT payload and return the user
   * This method is called after the JWT has been verified
   * @param payload The decoded JWT payload
   * @returns The validated user object
   */
  async validate(payload: { sub: string; email: string }) {
    try {
      // Use the validate method we implemented in AuthService
      const user = await this.authService.validateUserFromJwtPayload(payload);
      return user;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
