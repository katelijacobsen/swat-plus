import {Controller, Get, Query} from "@nestjs/common";
import {Can} from "@nestjs/authorization";
import {ListShiftsQueryDto} from "../dto/shifts.dto/list-shifts-query-dto.js";
import {ShiftService} from "./shift.service.js";


@Controller( 'shifts')
export class ShiftsController {
    constructor(private readonly shiftsService: ShiftService) {}


    @Get('on-duty')
    @Can.Anyone()
    findAll(@Query() query: ListShiftsQueryDto){
        return this.shiftsService.findAll(query.from, query.to);
    }
}