import {BadRequestException, ConflictException, Injectable, NotFoundException} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {ShiftModel} from "./shift.model.js";
import {ShiftEntity} from "./shift.entity.js";
import {
    FindOptionsRelations,
    In, IsNull, LessThan, LessThanOrEqual, MoreThan, QueryFailedError, Repository, UpdateResult
} from "typeorm";
import {CreateShiftDto} from "../dto/shifts.dto/create-shift-dto.js";
import {UpdateShiftDto} from "../dto/shifts.dto/update-shift-dto.js";
import {SwatTutorShiftEntity} from "./swat-tutor-shift.entity.js";
import {UserEntity} from "../users/user.entity.js";
import {DatabaseError} from "pg";

const WITH_TUTORS: FindOptionsRelations<ShiftEntity> = { assignments: {tutor: {competences: true}}};


@Injectable()
export class ShiftService{
    constructor(
        @InjectRepository(ShiftEntity)
        private readonly shiftRepository: Repository<ShiftEntity>,
        @InjectRepository(SwatTutorShiftEntity)
        private readonly assignmentRepository: Repository<SwatTutorShiftEntity>,
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
    ) {}

    async findInRange(from: Date, to: Date): Promise<ShiftModel[]> {
        this.assertValidPeriod(from, to);

        const shifts = await this.shiftRepository.find({
            where: { starting_at: LessThan(to), ending_at: MoreThan(from)},
            relations: WITH_TUTORS,
            order: {starting_at: 'ASC',
            assignments: {id: 'ASC'}}
        })

        return shifts.map((shift) => this.toModel(shift));
    }

    async findOnDuty(): Promise<ShiftModel[]> {
        const now = new Date();
        const shifts = await this.shiftRepository.find({
            where: {status: 'confirmed', starting_at: LessThanOrEqual(now), ending_at: MoreThan(now)},
            relations: WITH_TUTORS,
            order: {starting_at: 'ASC',
            assignments: {id: 'ASC'}}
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

    // Ret eller opdater en vagt
    async update(id: number,  dto: UpdateShiftDto): Promise<ShiftModel>{
        if(Object.keys(dto).length === 0) {
            throw new BadRequestException('Nothing to update');
        }
        const shift = await this.shiftRepository.findOne({ where: {id}, relations: WITH_TUTORS});
        if(!shift){
            throw new NotFoundException('Shift 404');
        }

        this.shiftRepository.merge(shift, dto);
        this.assertValidPeriod(shift.starting_at, shift.ending_at);

        // Skriver kun, hvis vagten stadig ikke er slettet
        let result: UpdateResult;
        try{
            result = await this.shiftRepository.update({id, deleted_at: IsNull()}, dto);
        } catch(error){
            this.rethrowAsConflict(error);
        }
        if(!result.affected){
            throw new NotFoundException('Shift 404');
        }
        return this.toModel(shift);
    }

    // Tildel en vagt til en tutor
    async assignTutor(shiftId: number, tutorId: number): Promise<void>{
        if(!await this.shiftRepository.existsBy({id: shiftId})){
            throw new NotFoundException('Shift not found, 404')
        }

        // Kun tutor og koordinator
        if(!await this.usersRepository.existsBy({id: tutorId, role: In(['tutor', 'coordinator'])})){
            throw new NotFoundException('Could not find tutor, 404');
        }
        try{
            await this.assignmentRepository.insert({shiftId, tutorId})
        } catch(error){
            this.rethrowAsConflict(error);
        }
    }

    // Fjern en tutor fra en vagt
    async removeTutor(shiftId: number, tutorId: number): Promise<void>{
        const result = await this.assignmentRepository.delete({shiftId, tutorId});
        if(!result.affected){
            throw new NotFoundException('Assignment not found, 404');
        }
    }

    /// ------------ PRIVATE
    // Databasen har afvist tildelingen. Oversæt dens fejl til 409
    private rethrowAsConflict(error: unknown): never{
        if(error instanceof QueryFailedError && error.driverError instanceof DatabaseError){
            if(error.driverError.constraint === 'swat_tutor_shift_no_overlap'){
                throw new ConflictException('Tutor already has a shift in this period');
            }
            if(error.driverError.constraint === 'swat_tutor_shift_swat_tutor_fk_shift_fk_key'){
                throw new ConflictException('Tutor is already on this shift');
            }
        }
        throw error;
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
            ending_at: shift.ending_at,
            room: shift.room ?? null,
            // yeah I know this ones long (:
            tutors: (shift.assignments ?? []).filter((assignment) => assignment.tutor).map((assignment) => ({id: assignment.tutor.id, firstname: assignment.tutor.firstname, lastname: assignment.tutor.lastname, competences: assignment.tutor.competences.map((competence) => ({id: competence.id, title: competence.title}))}))
        }
    }
}