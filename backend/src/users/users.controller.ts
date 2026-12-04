import {Controller, Get, Param, ParseIntPipe, Post, Body, Patch, Delete, HttpCode, Query} from '@nestjs/common';
import { UsersService } from "./users.service.js";
import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import { ListUsersQueryDto } from "../dto/list-users-query.dto/list-users-query.dto.js";

@Controller('users')
export class UsersController {
    // Brug UsersService – dependency injection
    constructor(private readonly usersService: UsersService) {}

    // Decorator Get: Hvad er det koden bruges til?
    @Get()
    // NestJS metoden
    findAll() {
        return this.usersService.findAll(@Query() query: ListUsersQueryDto) {
            return this.usersService.findAll(query.limit, query.after);
        };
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


    // Update User
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(id, updateUserDto);
    }


    // Delete user
    @Delete(':id')
    @HttpCode(204)
    remove(@Param('id', ParseIntPipe) id: number){
        this.usersService.remove(id);
    }


}