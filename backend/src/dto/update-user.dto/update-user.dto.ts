

// Klasse til når en user's data skal opdateres
import {OmitType, PartialType} from "@nestjs/mapped-types";
import {CreateUserDto} from "../create-user.dto/create-user.dto.js";

// extends PartialType genbruger data definitionen fra CreateUserDto
// PartialType tag alt fra CreateUserDto, men valgfrie i Update
// Dvs. fullname?=string f.eks.

// OmitType rydder password. Her siges at password skiftes i sit eget endpoint med hashing
// PartialType gør resten valgfrit og skipNullProperties bliver stadig valideret.
export class UpdateUserDto extends PartialType(
    OmitType(CreateUserDto, ['password'] as const),
        // Kontrollér når værdien er null
        { skipNullProperties: false})
     {}
