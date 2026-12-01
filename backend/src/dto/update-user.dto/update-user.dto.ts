

// Klasse til når en user's data skal opdateres
import {PartialType} from "@nestjs/mapped-types";
import {CreateUserDto} from "../create-user.dto/create-user.dto.js";

// extends PartialType genbruger data definitionen fra CreateUserDto
// PartialType tag alt fra CreateUserDto, men valgfrie i Update
// Dvs. fullname?=string f.eks.
export class UpdateUserDto extends PartialType(
    CreateUserDto,
    // Kontrollér når værdien er null
    { skipNullProperties: false}) {}
