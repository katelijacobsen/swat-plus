import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {ShiftEntity} from "./shift.entity.js";
import {ShiftsController} from "./shift.controller.js";
import {ShiftService} from "./shift.service.js";


@Module({
    imports: [TypeOrmModule.forFeature([ShiftEntity])],
    controllers: [ShiftsController],
    providers: [ShiftService],
})
export class ShiftModule {}