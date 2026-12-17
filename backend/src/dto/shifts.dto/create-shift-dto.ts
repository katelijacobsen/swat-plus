import {Type} from "class-transformer";
import {IsDate, IsIn, IsOptional, IsString, Length, ValidateIf} from "class-validator";
import {SHIFT_STATUSES, type ShiftStatus} from "../../shifts/shift.entity.js";


export class CreateShiftDto {
    @Type(() => Date) @IsDate() starting_at: Date;
    @Type(() => Date) @IsDate() ending_at: Date;
    // Bytter ud med IsOptional da databasen sætter unassigned, så kan vi få 400 uden en tom rum
    // God praksis er at afvise forkert input ved entry
    @ValidateIf((_, value) => value !== undefined) @IsIn(SHIFT_STATUSES) status?: ShiftStatus;
    @IsOptional() @IsString() @Length(1, 10)
    room?: string | null;
}