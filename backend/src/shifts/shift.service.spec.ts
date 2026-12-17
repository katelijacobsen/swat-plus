import {BadRequestException, ConflictException, NotFoundException} from "@nestjs/common";
import {IsNull, QueryFailedError} from "typeorm";
import {DatabaseError} from "pg";
import {ShiftService} from "./shift.service.js";

// Vi prøver kun, hvordan servicen opfører sig. Databasen er erstattet af vi.fn() i hver repository.
// Samme fejl som databasen kaster, når en spærring afviser en række
const constraintError = (constraint: string) =>
    new QueryFailedError('INSERT', [], Object.assign(new DatabaseError('violates constraint', 0, 'error'), {constraint}));

describe('ShiftService', () => {
    const shiftRepository = {
        find: vi.fn(), findOne: vi.fn(), create: vi.fn(), save: vi.fn(),
        merge: vi.fn(), update: vi.fn(), softDelete: vi.fn(), existsBy: vi.fn(),
    };
    const assignmentRepository = {insert: vi.fn(), delete: vi.fn()};
    const usersRepository = {existsBy: vi.fn()};
    let service: ShiftService;

    const from = new Date('2026-12-17T00:00:00Z');
    const to = new Date('2026-12-18T00:00:00Z');
    const nine = new Date('2026-12-17T09:00:00Z');
    const twelve = new Date('2026-12-17T12:00:00Z');

    const shiftWith = (assignments: object[] = []) => ({
        id: 1, status: 'confirmed', starting_at: nine, ending_at: twelve, room: 'D3.07', assignments,
    });
    const emma = {
        id: 7, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com',
        competences: [{id: 1, title: 'Git'}, {id: 2, title: 'Figma'}],
    };

    beforeEach(() => {
        vi.resetAllMocks();
        // merge og create gør i virkeligheden det her, så vi efterligner det
        shiftRepository.merge.mockImplementation((shift, dto) => Object.assign(shift, dto));
        shiftRepository.create.mockImplementation((dto) => ({...dto}));
        shiftRepository.save.mockImplementation(async (shift) => ({id: 5, ...shift}));
        service = new ShiftService(shiftRepository as never, assignmentRepository as never, usersRepository as never);
    });

    describe('findInRange', () => {
        it('viser tutorens navn og kompetencer, men ikke e-mail', async () => {
            shiftRepository.find.mockResolvedValue([shiftWith([{tutor: emma}])]);

            const [shift] = await service.findInRange(from, to);

            expect(shift.room).toBe('D3.07');
            expect(shift.tutors).toEqual([
                {id: 7, firstname: 'Emma', lastname: 'Christensen', competences: [{id: 1, title: 'Git'}, {id: 2, title: 'Figma'}]},
            ]);
        });

        it('springer en tutor over, der er soft-slettet', async () => {
            shiftRepository.find.mockResolvedValue([shiftWith([{tutor: null}, {tutor: emma}])]);

            const [shift] = await service.findInRange(from, to);

            expect(shift.tutors.map((tutor) => tutor.id)).toEqual([7]);
        });

        it('giver en tom liste, når ingen tutor er tildelt', async () => {
            shiftRepository.find.mockResolvedValue([shiftWith([])]);

            const [shift] = await service.findInRange(from, to);

            expect(shift.tutors).toEqual([]);
        });

        it('henter tutorer og kompetencer med i samme kald', async () => {
            shiftRepository.find.mockResolvedValue([]);

            await service.findInRange(from, to);

            expect(shiftRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({relations: {assignments: {tutor: {competences: true}}}}),
            );
        });

        it('afviser et interval, hvor slut ikke er efter start', async () => {
            await expect(service.findInRange(to, from)).rejects.toThrow(BadRequestException);
            expect(shiftRepository.find).not.toHaveBeenCalled();
        });
    });

    describe('findOnDuty', () => {
        it('spørger kun efter bekræftede vagter', async () => {
            shiftRepository.find.mockResolvedValue([shiftWith([{tutor: emma}])]);

            const [shift] = await service.findOnDuty();

            expect(shiftRepository.find).toHaveBeenCalledWith(
                expect.objectContaining({where: expect.objectContaining({status: 'confirmed'})}),
            );
            expect(shift.tutors).toHaveLength(1);
        });
    });

    describe('create', () => {
        it('gemmer vagten og svarer uden tutorer', async () => {
            const shift = await service.create({starting_at: nine, ending_at: twelve, room: 'D3.07'});

            expect(shiftRepository.save).toHaveBeenCalledTimes(1);
            expect(shift).toMatchObject({id: 5, room: 'D3.07', tutors: []});
        });

        it('gemmer ikke en vagt, der slutter før den starter', async () => {
            await expect(service.create({starting_at: twelve, ending_at: nine})).rejects.toThrow(BadRequestException);
            expect(shiftRepository.save).not.toHaveBeenCalled();
        });
    });

    describe('remove', () => {
        it('soft-sletter vagten', async () => {
            shiftRepository.softDelete.mockResolvedValue({affected: 1});

            await expect(service.remove(1)).resolves.toBeUndefined();
        });

        it('giver 404, når vagten ikke findes eller allerede er slettet', async () => {
            shiftRepository.softDelete.mockResolvedValue({affected: 0});

            await expect(service.remove(99)).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('afviser en tom ændring', async () => {
            await expect(service.update(1, {})).rejects.toThrow(BadRequestException);
            expect(shiftRepository.findOne).not.toHaveBeenCalled();
        });

        it('giver 404, når vagten ikke findes', async () => {
            shiftRepository.findOne.mockResolvedValue(null);

            await expect(service.update(99, {room: 'D3.07'})).rejects.toThrow(NotFoundException);
        });

        it('afviser en ændring, der gør at vagten slutter før den starter', async () => {
            shiftRepository.findOne.mockResolvedValue(shiftWith());

            await expect(service.update(1, {ending_at: new Date('2026-12-17T08:00:00Z')})).rejects.toThrow(BadRequestException);
            expect(shiftRepository.update).not.toHaveBeenCalled();
        });

        it('skriver kun, hvis vagten ikke er slettet, og svarer med tutorerne', async () => {
            shiftRepository.findOne.mockResolvedValue(shiftWith([{tutor: emma}]));
            shiftRepository.update.mockResolvedValue({affected: 1});

            const shift = await service.update(1, {room: 'D4.01'});

            expect(shiftRepository.update).toHaveBeenCalledWith({id: 1, deleted_at: IsNull()}, {room: 'D4.01'});
            expect(shift).toMatchObject({room: 'D4.01'});
            expect(shift.tutors).toHaveLength(1);
        });

        it('giver 404, hvis vagten blev slettet, mens vi rettede den', async () => {
            shiftRepository.findOne.mockResolvedValue(shiftWith());
            shiftRepository.update.mockResolvedValue({affected: 0});

            await expect(service.update(1, {room: 'D4.01'})).rejects.toThrow(NotFoundException);
        });

        it('giver 409, når en tutor ville blive dobbeltbooket', async () => {
            shiftRepository.findOne.mockResolvedValue(shiftWith());
            shiftRepository.update.mockRejectedValue(constraintError('swat_tutor_shift_no_overlap'));

            await expect(service.update(1, {starting_at: new Date('2026-12-17T08:00:00Z')})).rejects.toThrow(ConflictException);
        });
    });

    describe('assignTutor', () => {
        it('giver 404, når vagten ikke findes', async () => {
            shiftRepository.existsBy.mockResolvedValue(false);

            await expect(service.assignTutor(99, 7)).rejects.toThrow(NotFoundException);
            expect(assignmentRepository.insert).not.toHaveBeenCalled();
        });

        it('giver 404, når brugeren ikke er tutor eller koordinator', async () => {
            shiftRepository.existsBy.mockResolvedValue(true);
            usersRepository.existsBy.mockResolvedValue(false);

            await expect(service.assignTutor(1, 21)).rejects.toThrow(NotFoundException);
            expect(assignmentRepository.insert).not.toHaveBeenCalled();
        });

        it('tildeler tutoren', async () => {
            shiftRepository.existsBy.mockResolvedValue(true);
            usersRepository.existsBy.mockResolvedValue(true);

            await service.assignTutor(1, 7);

            expect(assignmentRepository.insert).toHaveBeenCalledWith({shiftId: 1, tutorId: 7});
        });

        it('giver 409, når tutoren allerede har en vagt i perioden', async () => {
            shiftRepository.existsBy.mockResolvedValue(true);
            usersRepository.existsBy.mockResolvedValue(true);
            assignmentRepository.insert.mockRejectedValue(constraintError('swat_tutor_shift_no_overlap'));

            await expect(service.assignTutor(1, 7)).rejects.toThrow('Tutor already has a shift in this period');
        });

        it('giver 409, når tutoren allerede er på vagten', async () => {
            shiftRepository.existsBy.mockResolvedValue(true);
            usersRepository.existsBy.mockResolvedValue(true);
            assignmentRepository.insert.mockRejectedValue(constraintError('swat_tutor_shift_swat_tutor_fk_shift_fk_key'));

            await expect(service.assignTutor(1, 7)).rejects.toThrow('Tutor is already on this shift');
        });

        it('lader en ukendt databasefejl gå videre i stedet for at skjule den som 409', async () => {
            shiftRepository.existsBy.mockResolvedValue(true);
            usersRepository.existsBy.mockResolvedValue(true);
            const boom = constraintError('noget_helt_andet');
            assignmentRepository.insert.mockRejectedValue(boom);

            await expect(service.assignTutor(1, 7)).rejects.toBe(boom);
        });
    });

    describe('removeTutor', () => {
        it('fjerner tildelingen', async () => {
            assignmentRepository.delete.mockResolvedValue({affected: 1});

            await expect(service.removeTutor(1, 7)).resolves.toBeUndefined();
            expect(assignmentRepository.delete).toHaveBeenCalledWith({shiftId: 1, tutorId: 7});
        });

        it('giver 404, når tildelingen ikke findes', async () => {
            assignmentRepository.delete.mockResolvedValue({affected: 0});

            await expect(service.removeTutor(1, 7)).rejects.toThrow(NotFoundException);
        });
    });
});