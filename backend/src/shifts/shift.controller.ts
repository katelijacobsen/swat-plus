import {Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query} from "@nestjs/common";
import {Can} from "@nestjs/authorization";
import {ListShiftsQueryDto} from "../dto/shifts.dto/list-shifts-query-dto.js";
import {ShiftService} from "./shift.service.js";
import {CreateShiftDto} from "../dto/shifts.dto/create-shift-dto.js";
import {ShiftPolicy} from "./shift.policy.js";
import {UserParamIdDto} from "../dto/user-param-id.dto/user-id-param.dto.js";
import {UpdateShiftDto} from "../dto/shifts.dto/update-shift-dto.js";
import {AssignTutorDto} from "../dto/shifts.dto/assign-tutor-dto.js";
import {ShiftTutorParamsDto} from "../dto/shifts.dto/shift-tutor-params-dto.js";


@Controller( 'shifts')
export class ShiftsController {
    constructor(private readonly shiftsService: ShiftService) {}


    // Giver ruten GET /shifts og alle kan have lov til at se kalenderen (ingen 403)
    // ListShiftsQueryDto validere input
    // vores egen funktion (findInRange) sender kun videre, da kernelogikken ligger i servicen.
    @Get()
    @Can.Anyone()
    findInRange(@Query() query: ListShiftsQueryDto){
        return this.shiftsService.findInRange(query.from, query.to)
    }

    @Get('on-duty')
    @Can.Anyone()
    findOnDuty(){
        return this.shiftsService.findOnDuty();
    }
    @Post()
    @Can(ShiftPolicy, 'manage')
    create(@Body() dto: CreateShiftDto){
        return this.shiftsService.create(dto)
    }
    @Delete(':id')
    @Can(ShiftPolicy, 'manage')
    @HttpCode(204)
    remove(@Param() param: UserParamIdDto){
        return this.shiftsService.remove(param.id)
    }

    @Patch(':id')
    @Can(ShiftPolicy, 'manage')
    update(@Param() param: UserParamIdDto, @Body() dto: UpdateShiftDto){
        return this.shiftsService.update(param.id, dto)
    }

    @Post(':id/tutors')
    @Can(ShiftPolicy, 'manage')
    assignTutor(@Param() param: UserParamIdDto, @Body() dto: AssignTutorDto){
        return this.shiftsService.assignTutor(param.id, dto.tutorId)
    }

    @Delete(':id/tutors/:tutorId')
    @Can(ShiftPolicy, 'manage')
    @HttpCode(204)
    removeTutor(@Param() param: ShiftTutorParamsDto){
        return this.shiftsService.removeTutor(param.id, param.tutorId)
    }
}