import { Body, Controller, Delete, Get, HttpCode, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { ChangePasswordDto, DeleteAccountDto, UpdateProfileDto } from './dto/account.dto';
import { LoginDto, SignUpDto } from './dto/auth.dto';
import { CurrentUser, JwtAuthGuard, type RequestUser } from './jwt-auth.guard';

const STRICT = { default: { limit: 10, ttl: 60_000 } };
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Throttle(STRICT) @Post('signup') signUp(@Body() dto: SignUpDto) {
    return this.auth.signUp(dto);
  }
  @Throttle(STRICT) @HttpCode(200) @Post('login') login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
  @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Get('me') me(@CurrentUser() user: RequestUser) {
    return this.auth.me(user.id);
  }
  @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Patch('me') updateMe(
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.auth.updateProfile(user.id, dto);
  }
  @Throttle(STRICT)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  @Post('change-password')
  changePassword(@CurrentUser() user: RequestUser, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(user.id, dto);
  }
  @Throttle(STRICT) @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Delete('me') deleteMe(
    @CurrentUser() user: RequestUser,
    @Body() dto: DeleteAccountDto,
  ) {
    return this.auth.deleteAccount(user.id, dto);
  }
}
