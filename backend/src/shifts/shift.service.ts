import {BadRequestException, Injectable, NotFoundException} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {ShiftModel} from "./shift.model.js";
import {ShiftEntity} from "./shift.entity.js";
import {LessThan, LessThanOrEqual, MoreThan, Repository} from "typeorm";
import {CreateShiftDto} from "../dto/shifts.dto/create-shift-dto.js";



@Injectable()
export class ShiftService{
    constructor(
        @InjectRepository(ShiftEntity)
        private readonly shiftRepository: Repository<ShiftEntity>,
    ) {}

    async findInRange(from: Date, to: Date): Promise<ShiftModel[]> {
        this.assertValidPeriod(from, to);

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

    // Create shift
    async create(dto: CreateShiftDto): Promise<ShiftModel>{
        this.assertValidPeriod(dto.starting_at, dto.ending_at);
        const shift = await this.shiftRepository.save(this.shiftRepository.create(dto));
        return this.toModel(shift);
    }
    // Slettes der to gange vil man få en 404 anden gang. TypeORM siger deleted_at IS NULL.
    async remove(id: number): Promise<void>{
        const result = await this.shiftRepository.softDelete(id);
        if (!result.affected) {
            throw new NotFoundException('Shift 404')
        }
    }

    private assertValidPeriod(start: Date, end: Date){
        if(start >=end){
            throw new BadRequestException('Misplaced shift')
        }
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