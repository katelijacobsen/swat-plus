import {IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength} from "class-validator";
import {Transform} from "class-transformer";
import {USER_TYPES, type UserType} from "../../users/user.entity.js";


//Transform kører før reglerne og IsNotEmpty holder øje

const trim_input = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;

export class CreateUserDto {
    @Transform(trim_input)
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstname: string;

    @Transform(trim_input)
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    lastname: string;

    @Transform(trim_input)
    @IsEmail()
    @MaxLength(50)
    email: string;

    @IsIn(USER_TYPES)
    role: UserType;

    @IsString()
    @MinLength(12)
    @MaxLength(128)
    password: string;
}
