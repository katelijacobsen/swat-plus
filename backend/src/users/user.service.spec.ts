import {ConflictException, NotFoundException} from "@nestjs/common";
import {PasswordHasher} from "@nestjs/authentication";
import {QueryFailedError} from "typeorm";
import {DatabaseError} from "pg";
import {UsersService} from "./users.service.js";
import {AuditLogEntity} from "../audit-log-entity.js";

// Vi prøver kun, hvordan servicen opfører sig. Databasen er erstattet af vi.fn().
// Samme fejl som databasen kaster, når en spærring afviser en række
const constraintError = (constraint: string) =>
    new QueryFailedError('INSERT', [], Object.assign(new DatabaseError('violates constraint', 0, 'error'), {constraint}));

describe('UsersService', () => {
    const usersRepository = {findOne: vi.fn(), create: vi.fn(), createQueryBuilder: vi.fn()};
    // Det, som dataSource.transaction giver servicen i hånden
    const manager = {
        find: vi.fn(), findOne: vi.fn(), save: vi.fn(), update: vi.fn(), softDelete: vi.fn(),
        existsBy: vi.fn(), insert: vi.fn(), delete: vi.fn(),
    };
    const dataSource = {transaction: vi.fn()};
    let service: UsersService;

    const ACTOR = 1;

    // Historikrækken, som servicen skriver
    const historyRow = (action: string, entityId: number, before: object | null, after: object | null) =>
        ({actorId: ACTOR, action, entityType: 'user', entityId, before, after});
    // De rækker, der er gemt i historikken
    const savedHistory = () => manager.save.mock.calls
        .filter(([target]) => target === AuditLogEntity)
        .map(([, row]) => row);
    // Hvem der er aktive admins lige nu
    const adminsAre = (...ids: number[]) => manager.find.mockResolvedValue(ids.map((id) => ({id})));

    beforeEach(() => {
        vi.resetAllMocks();
        // En transaktion kører bare det, servicen giver den, med vores manager
        dataSource.transaction.mockImplementation(async (work) => work(manager));
        // Adgangskoden hashes ikke for alvor. Ægte hashing er med vilje langsom (ca. 0,2 sekunder pr. kald, målt hos mig)
        vi.spyOn(PasswordHasher.prototype, 'hash').mockResolvedValue('hashed-password');
        adminsAre(ACTOR, 2);
        service = new UsersService(usersRepository as never, dataSource as never);
    });

    afterAll(() => {
        vi.restoreAllMocks();
    });

    describe('create', () => {
        const dto = {firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'tutor', password: 'a-long-test-passphrase'} as const;

        beforeEach(() => {
            // create gør i virkeligheden det her, så vi efterligner det. save giver brugeren et id
            usersRepository.create.mockImplementation((entity) => ({...entity}));
            manager.save.mockImplementation(async (target, row) => row === undefined ? {...target, id: 5} : row);
        });

        it('gemmer brugeren med en hashet adgangskode og svarer uden den', async () => {
            const user = await service.create(dto, ACTOR);

            const entity = usersRepository.create.mock.calls[0][0];
            expect(entity).toMatchObject({email: 'emma@example.com', role: 'tutor', hashedPassword: 'hashed-password'});
            expect(entity).not.toHaveProperty('password');
            expect(user).toEqual({id: 5, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'tutor'});
        });

        it('skriver historikken med aktøren og rollen', async () => {
            await service.create(dto, ACTOR);

            expect(savedHistory()).toEqual([historyRow('user.create', 5, null, {role: 'tutor'})]);
        });

        it('skriver hverken navn, e-mail eller adgangskode i historikken', async () => {
            await service.create(dto, ACTOR);

            const text = JSON.stringify(savedHistory());
            for (const secret of ['Emma', 'Christensen', 'example.com', 'passphrase', 'hashed-password']) {
                expect(text).not.toContain(secret);
            }
        });

        it('giver 409, når e-mailen er taget, og skriver ingen historik', async () => {
            manager.save.mockRejectedValue(constraintError('users_email_unique'));

            await expect(service.create(dto, ACTOR)).rejects.toThrow(ConflictException);
            expect(savedHistory()).toEqual([]);
        });

        it('lader en ukendt databasefejl gå videre i stedet for at skjule den som 409', async () => {
            const boom = constraintError('noget_helt_andet');
            manager.save.mockRejectedValue(boom);

            await expect(service.create(dto, ACTOR)).rejects.toBe(boom);
        });
    });

    describe('findOne', () => {
        it('svarer uden adgangskoden', async () => {
            usersRepository.findOne.mockResolvedValue({id: 9, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'student', hashedPassword: 'x'});

            await expect(service.findOne(9)).resolves.toEqual({id: 9, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'student'});
        });

        it('giver 404, når brugeren ikke findes eller er deaktiveret', async () => {
            usersRepository.findOne.mockResolvedValue(null);

            await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
        });
    });

    describe('findAll', () => {
        // En kæde, hvor hvert led giver kæden tilbage, ligesom en rigtig query builder
        const builder = {where: vi.fn(), orderBy: vi.fn(), take: vi.fn(), andWhere: vi.fn(), setParameter: vi.fn(), getMany: vi.fn()};

        beforeEach(() => {
            for (const step of [builder.where, builder.orderBy, builder.take, builder.andWhere, builder.setParameter]) {
                step.mockReturnValue(builder);
            }
            builder.getMany.mockResolvedValue([]);
            usersRepository.createQueryBuilder.mockReturnValue(builder);
        });

        it('henter én side efter cursoren, sorteret på id', async () => {
            await service.findAll({limit: 5, after: 40});

            expect(builder.where).toHaveBeenCalledWith('user.id > :after', {after: 40});
            expect(builder.orderBy).toHaveBeenCalledWith('user.id', 'ASC');
            expect(builder.take).toHaveBeenCalledWith(5);
        });

        it('lægger ingen filtre på, når der hverken er rolle eller søgning', async () => {
            await service.findAll({limit: 20, after: 0});

            expect(builder.andWhere).not.toHaveBeenCalled();
        });

        it('filtrerer på rolle', async () => {
            await service.findAll({limit: 20, after: 0, role: 'tutor'});

            expect(builder.andWhere).toHaveBeenCalledWith('user.role = :role', {role: 'tutor'});
        });

        it('søger på hvert ord for sig, så fornavn og efternavn kan stå i samme søgning', async () => {
            await service.findAll({limit: 20, after: 0, q: 'mathias nielsen'});

            expect(builder.andWhere).toHaveBeenCalledTimes(2);
            expect(builder.setParameter).toHaveBeenCalledWith('word0', '%mathias%');
            expect(builder.setParameter).toHaveBeenCalledWith('word1', '%nielsen%');
        });

        it('ignorerer ekstra mellemrum i søgningen', async () => {
            await service.findAll({limit: 20, after: 0, q: '   mathias    '});

            expect(builder.andWhere).toHaveBeenCalledTimes(1);
            expect(builder.setParameter).toHaveBeenCalledWith('word0', '%mathias%');
        });

        it('tager %, _ og \\ i søgningen bogstaveligt', async () => {
            await service.findAll({limit: 20, after: 0, q: '50%_\\'});

            expect(builder.setParameter).toHaveBeenCalledWith('word0', '%50\\%\\_\\\\%');
        });

        it('svarer uden adgangskoden', async () => {
            builder.getMany.mockResolvedValue([{id: 3, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'tutor', hashedPassword: 'x'}]);

            await expect(service.findAll({limit: 20, after: 0})).resolves.toEqual([
                {id: 3, firstname: 'Emma', lastname: 'Christensen', email: 'emma@example.com', role: 'tutor'},
            ]);
        });
    });
});