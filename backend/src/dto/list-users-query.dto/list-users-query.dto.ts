import { Type } from 'class-transformer'
import { IsInt, Max, Min } from "class-validator";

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
}