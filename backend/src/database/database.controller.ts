import {Controller, Get} from '@nestjs/common';
import {DatabaseService} from "./database.service.js";

@Controller('health')
export class DatabaseController {
    constructor(private readonly databaseService: DatabaseService) {}

    @Get()
    async check() {
        const rows = await this.databaseService.query('SELECT * FROM users WHERE deleted_at IS NULL',);

        return { database: 'up', users: rows[0].users}
    }
}
