import {Type} from "class-transformer";
import {IsDate, IsIn, IsOptional} from "class-validator";
import {SHIFT_STATUSES, type ShiftStatus} from "../../shifts/shift.entity.js";


export class CreateShiftDto {
    @Type(() => Date) @IsDate() starting_at: Date;
    @Type(() => Date) @IsDate() ending_at: Date;
    @IsOptional() @IsIn(SHIFT_STATUSES) status?: ShiftStatus;
}