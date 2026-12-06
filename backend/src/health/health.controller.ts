import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator} from "@nestjs/terminus";
import { Public} from "@nestjs/authentication";

@Public()
@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private  db: TypeOrmHealthIndicator,
    ) {}

    @Get()
    @HealthCheck()
    check(){
        return this.health.check([
            () => this.db.pingCheck('database').withTimeout('1s'),
        ])
    }
}
