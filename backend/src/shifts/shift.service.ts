import {BadRequestException, Injectable} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {ShiftModel} from "./shift.model.js";
import {ShiftEntity} from "./shift.entity.js";
import {LessThan, LessThanOrEqual, MoreThan, Repository} from "typeorm";


@Injectable()
export class ShiftService{
    constructor(
        @InjectRepository(ShiftEntity)
        private readonly shiftRepository: Repository<ShiftEntity>,
    ) {}

    async findInRange(from: Date, to: Date): Promise<ShiftModel[]> {
        if (from >= to) {
            throw new BadRequestException('error')
        }

        const shifts = await this.shiftRepository.find({
            where: { starting_at: LessThan(to), ending_at: MoreThan(from)},
            order: { starting_at: 'ASC'},
        })

        return shifts.map((shift) => this.toModel(shift));
    }

    async findOnDuty(): Promise<ShiftModel[]> {
        const now = new Date();
        const shifts = await this.shiftRepository.find({
            where: {status: 'confirmed', starting_at: LessThanOrEqual(now), ending_at: MoreThan(now)},
            order: {starting_at: 'ASC'},
        });
        return shifts.map((shift) => this.toModel(shift));
    }

    private toModel(shift: ShiftEntity): ShiftModel{
        return {
            id: shift.id,
            status: shift.status,
            starting_at: shift.starting_at,
            ending_at: shift.ending_at
        }
    }
}