import {IsInt, Max, Min} from "class-validator";

// Vi laver en body til vores POST
// Forventer at skull få en /shifts/:id/tutors
export class AssignTutorDto {
    @IsInt()
    @Min(1)
    @Max(2147483647)
    tutorId: number;
}