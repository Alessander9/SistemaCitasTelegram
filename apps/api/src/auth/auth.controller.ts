import { Controller, Post, Body, Get, UseGuards, Request, HttpCode, HttpStatus, UsePipes, PipeTransform, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { LoginSchema, LoginInput } from '@integra/validation';

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: any) {}

  transform(value: any) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException(result.error.format());
    }
    return result.data;
  }
}

// DTOs for Swagger documentation
export class LoginDto {
  @ApiProperty({ example: 'admin@integraclinic.com' })
  email!: string;

  @ApiProperty({ example: 'Password123!' })
  password!: string;
}

export class TokenDto {
  @ApiProperty()
  refreshToken!: string;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión con correo y contraseña' })
  @UsePipes(new ZodValidationPipe(LoginSchema))
  async login(@Body() loginInput: LoginDto) {
    return this.authService.login(loginInput);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refrescar el access token usando un refresh token válido' })
  async refresh(@Body() body: TokenDto) {
    if (!body.refreshToken) {
      throw new BadRequestException('Refresh token requerido');
    }
    return this.authService.refresh(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cerrar sesión e invalidar el refresh token' })
  async logout(@Body() body: TokenDto) {
    if (!body.refreshToken) {
      throw new BadRequestException('Refresh token requerido');
    }
    return this.authService.logout(body.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener información del usuario autenticado' })
  async getProfile(@Request() req: any) {
    return req.user;
  }
}
