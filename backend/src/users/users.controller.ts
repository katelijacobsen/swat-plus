import { Controller, Get, Param, ParseIntPipe, Post, Body } from '@nestjs/common';
import { UsersService } from "./users.service.js";
import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";


@Controller('users')
export class UsersController {
    // Brug UsersService – dependency injection
    constructor(private readonly usersService: UsersService) {}
    // Decorator Get: Hvad er det koden bruges til?
    @Get()
    // NestJS metoden
    findAll() {
        return this.usersService.findAll();
    }
    // Get one user ID
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number){
        return this.usersService.findOne(id)
    }
    // Create User
    @Post()
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto)
    }
}