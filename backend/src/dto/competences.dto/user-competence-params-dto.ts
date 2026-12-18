import {UserParamIdDto} from "../user-param-id.dto/user-id-param.dto.js";
import {IsInt, Max, Min} from "class-validator";
import {Type} from "class-transformer";

// Params til DELETE /users/:id/competences/:competenceId
export class UserCompetenceParamsDto extends UserParamIdDto {
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    competenceId: number;
}