import { Policy } from '@nestjs/authorization';
import type { UserEntity } from './user.entity.js';

@Policy()
export class UserPolicy {
    // Kun admin må administrere brugere
    manage(user: UserEntity | null) {
        return user?.role === 'admin';
    }
}