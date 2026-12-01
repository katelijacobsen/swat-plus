

// Klasse til når en user's data skal opdateres
import {PartialType} from "@nestjs/mapped-types";
import {CreateUserDto} from "../create-user.dto/create-user.dto.js";

export class UpdateUserDto extends PartialType(CreateUserDto, { skipNullProperties: false}) {}
