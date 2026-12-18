import {IsInt, Max, Min} from "class-validator";

// Body til POST /users/:id/competences
export class AssignCompetenceDto {
    @IsInt()
    @Min(1)
    @Max(2147483647)
    competenceId: number;
}