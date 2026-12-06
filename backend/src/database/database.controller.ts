import {Controller, Get} from '@nestjs/common';
import {DataSource} from "typeorm";

@Controller('health')
export class DatabaseController {
    constructor(private readonly dataSource: DataSource) {}

    @Get()
    async check() {
        const rows = await this.dataSource.query('SELECT * FROM users WHERE deleted_at IS NULL',);

        return { database: 'up', users: rows[0].users}
    }
}
