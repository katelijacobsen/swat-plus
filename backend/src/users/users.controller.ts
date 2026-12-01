import { Controller, Get } from '@nestjs/common';

@Controller('users')
export class UsersController {
    // Decorator Get: Hvad er det koden bruges til?
    @Get()
    // NestJS metoden
    findAll() {
        // array af objekter (hardcoded)
        return [
            {
                id: 1,
                firstname: 'A',
                lastname: 'B',
                email: 'a@b.com',
                role: 'admin',
            },
            {
                id: 2,
                firstname: 'C',
                lastname: 'D',
                email: 'c@d.com',
                role: 'student',
            },
        ]
    }
}