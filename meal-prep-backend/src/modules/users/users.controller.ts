import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { UsersProvider } from './users.provider';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RegisterDto } from './DTOs/register.dto';
import { LoginDto } from './DTOs/login.dto';
import { GetUsersDto } from './DTOs/getUsers.dto';
import { RegisterResponseDto } from './DTOs/registerResponse.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UsersController {
    constructor(private readonly usersProvider: UsersProvider) {}

    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Registrar usuario', description: 'Crea un nuevo usuario con rol de usuario común' })
    @ApiBody({ type: RegisterDto })
    @ApiResponse({ status: 201, description: 'Usuario creado correctamente', type: RegisterResponseDto })
    @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
    @ApiResponse({ status: 409, description: 'El email ya está en uso' })
    async createUser(@Body() body: RegisterDto): Promise<RegisterResponseDto> {
        return await this.usersProvider.register(body);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Iniciar sesión', description: 'Autentica al usuario y retorna un JWT' })
    @ApiBody({ type: LoginDto })
    @ApiResponse({ status: 200, description: 'Login exitoso', schema: { example: { accessToken: 'eyJhbGci...' } } })
    @ApiResponse({ status: 401, description: 'Credenciales incorrectas' })
    async loginUser(@Body() user: LoginDto): Promise<{accessToken:string}> {
        return await this.usersProvider.login(user);
    }

    @Get('all')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('administrador')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Obtener usuarios', description: 'Devuelve una lista de usuarios de maneras paginada' })
    @ApiResponse({ status: 200, description: 'Usuarios obtenidos correctamente', type: [GetUsersDto] })
    @ApiResponse({ status: 401, description: 'Credenciales incorrectas' })
    @ApiResponse({ status: 403, description: 'Acceso denegado' })
    getAllFilterByName(
        @Query('page')page: number,
        @Query('nombre')name: string
    ): Promise<GetUsersDto> {
        return this.usersProvider.getAllFilterByName(page, name);
    }
}
