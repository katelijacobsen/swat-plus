import {IsEmail, IsNotEmpty, IsString} from "class-validator";

export class SignInDto {
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}

// NestJS docs fortæller der ikke er behov for MinLength
// Dvs. det er kun behov for det hvis man skal oprette en bruger.