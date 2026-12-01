import {IsEmail, IsIn, IsNotEmpty, IsString, MaxLength} from "class-validator";

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstname: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    lastname: string;

    @IsEmail()
    @MaxLength(50)
    email: string;

    @IsIn(['admin', 'coordinator', 'tutor', 'lector', 'student'])
    role: string;
}
