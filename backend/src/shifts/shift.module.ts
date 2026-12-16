import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {ShiftEntity} from "./shift.entity.js";
import {ShiftsController} from "./shift.controller.js";
import {ShiftService} from "./shift.service.js";
import {ShiftPolicy} from "./shift.policy.js";
import {SwatTutorShiftEntity} from "./swat-tutor-shift.entity.js";
import {UserEntity} from "../users/user.entity.js";


@Module({
    imports: [TypeOrmModule.forFeature([ShiftEntity, SwatTutorShiftEntity, UserEntity])],
    controllers: [ShiftsController],
    providers: [ShiftService, ShiftPolicy],
})
export class ShiftModule {}