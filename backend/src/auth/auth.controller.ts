import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import {SignInDto} from "../dto/sign-in-dto.js";
import {minutes, Throttle} from "@nestjs/throttler";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Throttle({default: {limit: 30, ttl: minutes(15)} })
    @Public()
    @Post('token')
    @HttpCode(200)
    signIn(@Body() signInDto: SignInDto) {
        return this.authService.signIn(signInDto.email, signInDto.password);
    }
}