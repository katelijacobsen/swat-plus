import {Controller, Get, Param, Post, Body, Patch, Delete, HttpCode, Query} from '@nestjs/common';
import { UsersService } from "./users.service.js";
import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import { UserParamIdDto } from "../dto/user-param-id.dto/user-id-param.dto.js";
import { ListUsersQueryDto } from "../dto/list-users-query.dto/list-users-query.dto.js";
import { Can } from "@nestjs/authorization";
import { UserPolicy } from "./user.policy.js";
import {CurrentUser} from "@nestjs/authentication";
import {UserCompetenceParamsDto} from "../dto/competences.dto/user-competence-params-dto.js";
import {AssignCompetenceDto} from "../dto/competences.dto/assign-competence-dto.js";

@Controller('users')
@Can(UserPolicy, 'manage')
export class UsersController {
    // Brug UsersService – dependency injection
    constructor(private readonly usersService: UsersService) {}

    // Decorator Get: Hvad er det koden bruges til?
    @Get()
    // NestJS metoden
    // Henter vores Query
    findAll(@Query() query: ListUsersQueryDto) {
        return this.usersService.findAll(query);
    }


    // Get one user ID
    @Get(':id')
    findOne(@Param() params: UserParamIdDto){
        // ændringen her gør at den identificerer brugeren's id ud fra klassen
        return this.usersService.findOne(params.id)
    }


    // Create User
    @Post()
    create(@Body() createUserDto: CreateUserDto,
           @CurrentUser('id') actorId: number) {
        return this.usersService.create(createUserDto, actorId)
    }


    // Update User
    @Patch(':id')
    update(
        @Param() param : UserParamIdDto,
        @Body() updateUserDto: UpdateUserDto,
        @CurrentUser('id') actorId: number) {
        return this.usersService.update(param.id, updateUserDto, actorId);
    }


    // Delete user
    @Delete(':id')
    @HttpCode(204)
    remove(@Param() param: UserParamIdDto, @CurrentUser('id') actorId: number){
        return this.usersService.remove(param.id, actorId);
    }


    // Get tutors kompetencer
    @Get(':id/competences')
    findCompetences(@Param() param: UserParamIdDto) {
        return this.usersService.findCompetences(param.id);
    }

    // Add tutor en kompetence
    @Post(':id/competences')
    addCompetence(
        @Param() param: UserParamIdDto,
        @Body() dto: AssignCompetenceDto,
        @CurrentUser('id') actorId: number) {
        return this.usersService.addCompetence(param.id, dto.competenceId, actorId);
    }

    // Delete kompetence fra en tutor
    @Delete(':id/competences/:competenceId')
    @HttpCode(204)
    removeCompetence(
        @Param() param: UserCompetenceParamsDto,
        @CurrentUser('id') actorId: number) {
        return this.usersService.removeCompetence(param.id, param.competenceId, actorId);
    }



}