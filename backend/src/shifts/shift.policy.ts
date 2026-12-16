import {Policy} from "@nestjs/authorization";
import {UserEntity} from "../users/user.entity.js";


// Hvem har lov til at styre vagterne
@Policy()
export class ShiftPolicy {
    manage(user: UserEntity | null ) {
        return user?.role === 'admin' || user?.role === 'coordinator';
    }
}