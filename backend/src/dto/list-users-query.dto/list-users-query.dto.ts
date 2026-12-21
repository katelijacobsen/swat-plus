import {Transform, Type} from 'class-transformer'
import {IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min} from "class-validator";
import {USER_TYPES, type UserType} from "../../users/user.entity.js";

// Query parameter
export class ListUsersQueryDto {
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 20

    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    after: number = 0;

    // Bruger med rolle
    @IsOptional()
    @IsIn(USER_TYPES)
    role?: UserType;

    // Søgning
    @IsOptional()
    @IsString()
    @MaxLength(50)
    q?: string;
}