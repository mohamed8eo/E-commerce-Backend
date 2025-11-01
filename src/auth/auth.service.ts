/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import 'dotenv/config';
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { db } from '../db';
import { refreshTokens, users } from 'src/db/schema';
import { eq } from 'drizzle-orm';
import { SignUpDto } from './dto/signup.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { SignInDto } from './dto/signin.dto';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async validateUserFromJwtPayload(payload: { sub: string; email: string }) {
    const userArray = await db
      .select()
      .from(users)
      .where(eq(users.id, payload.sub));

    const user = userArray[0];

    if (!user || user.email !== payload.email) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // Return user without sensitive data
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    };
  }

  private generateAccessToken(user: { id: string; email: string }) {
    const payload = { sub: user.id, email: user.email };

    // Access token expires in 15 minutes
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    return accessToken;
  }

  private generateRefreshToken(user: { id: string; email: string }) {
    const payload = { sub: user.id, email: user.email };

    // Refresh token expires in 7 days
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
    });

    return refreshToken;
  }

  private generateTokens(user: { id: string; email: string }) {
    return {
      accessToken: this.generateAccessToken(user),
      refreshToken: this.generateRefreshToken(user),
    };
  }

  async signUp(signUpDto: SignUpDto) {
    const { name, email, password } = signUpDto;

    // Check if user already exists
    const existingRows = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existingRows.length > 0) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const inserted = await db
      .insert(users)
      .values({
        name,
        email,
        password: hashedPassword,
      })
      .returning();

    const user = inserted[0];

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Store refresh token in database (store it directly, not hashed)
    await db.insert(refreshTokens).values({
      token: tokens.refreshToken,
      userId: user.id,
    });

    return {
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      tokens: tokens,
    };
  }

  async signIn(signInDto: SignInDto) {
    const { email, password } = signInDto;

    // Find user by email
    const userArray = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    const user = userArray[0];

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Delete old refresh token if it exists
    const existingRefreshToken = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.userId, user.id));

    if (existingRefreshToken.length > 0) {
      await db.delete(refreshTokens).where(eq(refreshTokens.userId, user.id));
    }

    // Generate new tokens
    const tokens = this.generateTokens(user);

    // Store new refresh token
    await db.insert(refreshTokens).values({
      token: tokens.refreshToken,
      userId: user.id,
    });

    return {
      message: 'User signed in successfully',
      tokens: tokens,
    };
  }

  async refresh(refreshToken: string) {
    try {
      // 1. Verify the refresh token is valid and not expired
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        email: string;
      }>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      // 2. Find the stored refresh token for this user
      const [storedTokenRecord] = await db
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.userId, payload.sub));

      if (!storedTokenRecord) {
        throw new UnauthorizedException('Refresh token expired or invalid');
      }

      // 3. Verify that the provided token matches the stored token EXACTLY
      if (refreshToken !== storedTokenRecord.token) {
        // Token doesn't match - this is an old/used token!
        throw new UnauthorizedException('Refresh token expired or invalid');
      }

      // 4. Get user data
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.sub));

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // 5. Delete the old refresh token from database (it's now invalid)
      await db.delete(refreshTokens).where(eq(refreshTokens.userId, user.id));

      // 6. Generate NEW access token AND new refresh token
      const newTokens = this.generateTokens(user);

      // 7. Store the new refresh token in database (store directly, not hashed)
      await db.insert(refreshTokens).values({
        userId: user.id,
        token: newTokens.refreshToken,
      });

      return {
        message: 'Tokens refreshed successfully',
        tokens: newTokens,
      };
    } catch (err) {
      // If token is expired
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Refresh token expired or invalid');
      }
      // If token is malformed
      if (err.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Refresh token expired or invalid');
      }
      // Any other error
      throw new UnauthorizedException('Refresh token expired or invalid');
    }
  }

  // Optional: Method to logout and invalidate refresh token
  async logout(userId: string) {
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, userId));

    return {
      message: 'Logged out successfully',
    };
  }
}
