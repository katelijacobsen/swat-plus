import {UserParamIdDto} from "../user-param-id.dto/user-id-param.dto.js";
import {IsInt, Max, Min} from "class-validator";
import {Type} from "class-transformer";

export class ShiftTutorParamsDto extends UserParamIdDto{
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    tutorId: number;

}