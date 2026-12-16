import {Controller, Get, Query} from "@nestjs/common";
import {Can} from "@nestjs/authorization";
import {ListShiftsQueryDto} from "../dto/shifts.dto/list-shifts-query-dto.js";
import {ShiftService} from "./shift.service.js";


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
}