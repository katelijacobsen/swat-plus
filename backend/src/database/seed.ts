// Seed: realistiske testdata til udvikling og test. Kør det aldrig mod produktion.
//
// Docker (din lokale database), fra projektets rodmappe efter `docker compose build`:
//   docker compose run --rm --entrypoint node migrate dist/database/seed.js
// Neon (en dev-branch, ikke production), fra backend efter `npm run build`:
//   node --env-file=../.env dist/database/seed.js
//
// Bruger samme forbindelse som migrationerne (data-source.ts) og kører alt i én transaktion:
// fejler én INSERT, bliver intet gemt. Kører scriptet igen, gør det ingenting.
//
// Alle testbrugere har passwordet TEST_PASSWORD. Det hashes med PasswordHasher, ligesom
// når appen opretter en bruger, så du kan logge ind som dem.
import { PasswordHasher } from '@nestjs/authentication';
import type { EntityManager } from 'typeorm';
import dataSource from './data-source.js';

const TEST_PASSWORD = 'SwatPlus-test-2026';
const TIME_ZONE = 'Europe/Copenhagen';

type UserType = 'admin' | 'coordinator' | 'tutor' | 'lector' | 'student';
type SeedUser = [UserType, string, string, string, string | null];

// [type, fornavn, efternavn, email, telefon (E.164) eller null]
const USERS: SeedUser[] = [
    ['admin', 'Mette', 'Holm', 'mhol@example.com', null],
    ['coordinator', 'Sofie', 'Lund', 'sofie.lund@stud.example.com', '+4528413377'],

    ['tutor', 'Mathias', 'Nielsen', 'mathias.nielsen@stud.example.com', '+4521450918'],
    ['tutor', 'Emma', 'Christensen', 'emma.christensen@stud.example.com', '+4530127764'],
    ['tutor', 'Oliver', 'Hansen', 'oliver.hansen@stud.example.com', '+4542871203'],
    ['tutor', 'Ida', 'Pedersen', 'ida.pedersen@stud.example.com', '+4551236690'],
    ['tutor', 'Noah', 'Larsen', 'noah.larsen@stud.example.com', '+4526984417'],
    ['tutor', 'Freja', 'Sørensen', 'freja.sorensen@stud.example.com', '+4560344852'],
    ['tutor', 'William', 'Rasmussen', 'william.rasmussen@stud.example.com', '+4540559126'],
    ['tutor', 'Clara', 'Jørgensen', 'clara.jorgensen@stud.example.com', '+4522786035'],
    ['tutor', 'Lucas', 'Petersen', 'lucas.petersen@stud.example.com', '+4531670248'],
    ['tutor', 'Alma', 'Madsen', 'alma.madsen@stud.example.com', '+4553918870'],
    ['tutor', 'Elias', 'Kristensen', 'elias.kristensen@stud.example.com', '+4527305519'],
    ['tutor', 'Linnea', 'Berg', 'linnea.berg@stud.example.com', '+46703184529'],

    ['lector', 'Henrik', 'Thomsen', 'heth@example.com', '+4541208833'],
    ['lector', 'Anne', 'Mortensen', 'anmo@example.com', '+4529931407'],
    ['lector', 'Peter', 'Kjær', 'pekj@example.com', '+4561487722'],
    ['lector', 'Louise', 'Bach', 'loba@example.com', null],
    ['lector', 'Jens', 'Vestergaard', 'jeve@example.com', '+4520734651'],
    ['lector', 'Camilla', 'Friis', 'cafr@example.com', '+4532658190'],

    ['student', 'Victor', 'Andersen', 'victor.andersen@stud.example.com', '+4529117402'],
    ['student', 'Agnes', 'Poulsen', 'agnes.poulsen@stud.example.com', null],
    ['student', 'Malthe', 'Johansen', 'malthe.johansen@stud.example.com', '+4561229087'],
    ['student', 'Ella', 'Møller', 'ella.moller@stud.example.com', null],
    ['student', 'Carl', 'Jakobsen', 'carl.jakobsen@stud.example.com', '+4520668314'],
    ['student', 'Olivia', 'Knudsen', 'olivia.knudsen@stud.example.com', null],
    ['student', 'Oscar', 'Mikkelsen', 'oscar.mikkelsen@stud.example.com', '+4550791143'],
    ['student', 'Josefine', 'Eriksen', 'josefine.eriksen@stud.example.com', '+4524480976'],
    ['student', 'August', 'Frederiksen', 'august.frederiksen@stud.example.com', null],
    ['student', 'Nora', 'Laursen', 'nora.laursen@stud.example.com', '+4541902385'],
    ['student', 'Alfred', 'Henriksen', 'alfred.henriksen@stud.example.com', '+4532815560'],
    ['student', 'Luna', 'Schmidt', 'luna.schmidt@stud.example.com', '+4915209876543'],
    ['student', 'Valdemar', 'Lund', 'valdemar.lund@stud.example.com', null],
    ['student', 'Sara', 'Ahmed', 'sara.ahmed@stud.example.com', '+4526017734'],
    ['student', 'Emil', 'Dahl', 'emil.dahl@stud.example.com', '+4553340671'],
    ['student', 'Maja', 'Holm', 'maja.holm@stud.example.com', null],
    ['student', 'Anton', 'Berg', 'anton.berg@stud.example.com', '+4791234567'],
    ['student', 'Laura', 'Svendsen', 'laura.svendsen@stud.example.com', null],
    ['student', 'Johan', 'Mathiesen', 'johan.mathiesen@stud.example.com', '+4522194408'],
    ['student', 'Asta', 'Bertelsen', 'asta.bertelsen@stud.example.com', '+4561573382'],
    ['student', 'Arthur', 'Nielsen', 'arthur.nielsen@stud.example.com', null],
    ['student', 'Mille', 'Vinther', 'mille.vinther@stud.example.com', null],
    ['student', 'Theo', 'Clausen', 'theo.clausen@stud.example.com', '+4540386619'],
    ['student', 'Esther', 'Bang', 'esther.bang@stud.example.com', '+4528850271'],
    ['student', 'Hugo', 'Lindqvist', 'hugo.lindqvist@stud.example.com', '+46739012345'],
    ['student', 'Silje', 'Iversen', 'silje.iversen@stud.example.com', null],
];
// Silje har forladt studiet: hun er soft-deleted, så hendes email kan bruges igen
const DELETED_EMAIL = 'silje.iversen@stud.example.com';

// De 5 første findes allerede fra InitScheme. Titler er højst 20 tegn
const COMPETENCES = [
    'Coding', 'Design', 'Git', 'Figma', 'VS Code',
    'TypeScript', 'JavaScript', 'HTML & CSS', 'React', 'Node.js',
    'SQL', 'Docker', 'Python', 'Java', 'C#',
    'Unity', 'Blender', 'Photoshop', 'Illustrator', 'WordPress',
];

// Hvad hver SWAT-tutor (og koordinatoren, som også er tutor) kan hjælpe med
const TUTOR_COMPETENCES: Record<string, string[]> = {
    'sofie.lund@stud.example.com': ['Coding', 'Git', 'TypeScript', 'React'],
    'mathias.nielsen@stud.example.com': ['Coding', 'JavaScript', 'Node.js', 'SQL'],
    'emma.christensen@stud.example.com': ['Design', 'Figma', 'Photoshop', 'Illustrator'],
    'oliver.hansen@stud.example.com': ['Git', 'Docker', 'Python', 'VS Code'],
    'ida.pedersen@stud.example.com': ['Design', 'Figma', 'HTML & CSS'],
    'noah.larsen@stud.example.com': ['Coding', 'Java', 'C#', 'Unity'],
    'freja.sorensen@stud.example.com': ['Design', 'Blender', 'Unity'],
    'william.rasmussen@stud.example.com': ['SQL', 'Python', 'Docker'],
    'clara.jorgensen@stud.example.com': ['HTML & CSS', 'WordPress', 'Figma'],
    'lucas.petersen@stud.example.com': ['TypeScript', 'React', 'Node.js', 'Git'],
    'alma.madsen@stud.example.com': ['Design', 'Illustrator', 'Photoshop', 'Figma'],
    'elias.kristensen@stud.example.com': ['Coding', 'C#', 'Java', 'VS Code'],
    'linnea.berg@stud.example.com': ['JavaScript', 'HTML & CSS', 'Git'],
};

const ROOMS = ['A1.12', 'A2.04', 'B1.07', 'B3.15', 'C2.21', 'Aud. 1'];

const MATERIALS = [
    'Introduktion til Git: branches, merge og pull requests. Slides ligger på Moodle.',
    'Figma workshop: auto layout og komponenter. Studerende skal have Figma-konto.',
    'HTML & CSS: flexbox og grid. Opgaven udleveres i timen.',
    'Første møde med TypeScript: typer og interfaces.',
    null,
    'Eksamensprojekt: vejledning i grupper. Tutorer hjælper med Git-konflikter.',
    'React: komponenter, props og state. Startprojekt på GitHub Classroom.',
    'SQL: SELECT, JOIN og GROUP BY på et datasæt om biografer.',
    'Unity: første scene og en spiller, der kan bevæge sig.',
    null,
    'Docker: byg et image og kør en container med en database.',
];

const QUEUE_INFO = [
    'Får merge conflict i main efter pull fra gruppen. Ved ikke hvilken version jeg skal beholde.',
    'Auto layout i Figma skubber mine knapper ud af rammen.',
    'npm install fejler med EACCES på min Mac.',
    'Mit CSS grid bliver til én lang kolonne på mobil.',
    'Hvordan laver jeg en foreign key mellem to tabeller?',
    'VS Code finder ikke mit Python-interpreter.',
    'Min React-komponent renderer to gange, og jeg forstår ikke hvorfor.',
    'Docker compose siger port 5432 is already allocated.',
    'Har brug for hjælp til at eksportere ikoner fra Illustrator som SVG.',
    'Git push bliver afvist: Updates were rejected because the tip of your current branch is behind.',
    'TypeScript klager over at en værdi kan være undefined.',
    'Min Unity-spiller falder gennem gulvet.',
    'WordPress-temaet viser ikke mine billeder efter flytning.',
    'Forstår ikke forskellen på LEFT JOIN og INNER JOIN.',
    'Hvordan opsætter jeg SSH-nøgle til GitHub?',
];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** En række med RETURNING id. */
async function insertOne(m: EntityManager, sql: string, params: unknown[]): Promise<number> {
    const [row] = await m.query(sql, params);
    return row.id;
}

/** Mange rækker i én INSERT: [[a, b], [c, d]] bliver VALUES ($1, $2), ($3, $4). */
async function insertMany(m: EntityManager, table: string, columns: string[], rows: unknown[][]) {
    const values = rows.map((row, r) => `(${row.map((_, c) => `$${r * row.length + c + 1}`).join(', ')})`);
    await m.query(`INSERT INTO ${table} (${columns.join(', ')}) VALUES ${values.join(', ')}`, rows.flat());
}

/** 'YYYY-MM-DD' plus et antal dage, uden tidszone-problemer. */
function addDays(date: string, days: number): string {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

async function seed(m: EntityManager) {
    const now = Date.now();

    // 1. Kompetencer: de 5 fra InitScheme springes over
    for (const title of COMPETENCES) {
        await m.query('INSERT INTO competences (title) VALUES ($1) ON CONFLICT (title) DO NOTHING', [title]);
    }
    const competenceRows: { id: number; title: string }[] = await m.query('SELECT id, title FROM competences');
    const competenceId = new Map(competenceRows.map((c) => [c.title, c.id]));

    // 2. Brugere. Hver får sit eget hash (eget salt), præcis som når appen opretter en bruger
    const hasher = new PasswordHasher();
    const hashes = await Promise.all(USERS.map(() => hasher.hash(TEST_PASSWORD)));
    const userId = new Map<string, number>();
    for (const [i, [type, firstname, lastname, email, phone]] of USERS.entries()) {
        const createdAt = new Date(now - (120 - i) * DAY); // oprettet hen over semesteret
        const deletedAt = email === DELETED_EMAIL ? new Date(now - 10 * DAY) : null;
        userId.set(email, await insertOne(m,
            `INSERT INTO users (user_type, firstname, lastname, email, hashed_password, phone_number, created_at, updated_at, deleted_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8) RETURNING id`,
            [type, firstname, lastname, email, hashes[i], phone, createdAt, deletedAt]));
    }
    const ids = (type: UserType) => USERS.filter((u) => u[0] === type && u[3] !== DELETED_EMAIL).map((u) => userId.get(u[3])!);
    const tutors = [...ids('coordinator'), ...ids('tutor')];
    const lectors = ids('lector');
    const students = ids('student');

    // 3. Tutorernes kompetencer
    await insertMany(m, 'swat_tutor_competences', ['swat_tutor_fk', 'competence_fk'],
        Object.entries(TUTOR_COMPETENCES).flatMap(([email, titles]) =>
            titles.map((title) => [userId.get(email), competenceId.get(title)])));

    // 4. Vagter: man-tor, 9-12 og 12-15, fra sidste uge til om to uger (32 vagter).
    //    Vagter, der er begyndt, er bekræftet. Fremtidige får en blanding af statusser
    const [{ monday }] = await m.query(
        `SELECT to_char(date_trunc('week', now() AT TIME ZONE '${TIME_ZONE}'), 'YYYY-MM-DD') AS monday`);
    const futureStatuses = ['confirmed', 'pending', 'confirmed', 'unassigned', 'pending', 'declined'];
    const shifts: { id: number; start: Date; status: string; tutors: number[] }[] = [];
    let future = 0;
    for (const week of [-1, 0, 1, 2]) {
        for (const day of [0, 1, 2, 3]) {
            for (const [from, to] of [['09:00', '12:00'], ['12:00', '15:00']]) {
                const date = addDays(monday, week * 7 + day);
                const [row] = await m.query(
                    `INSERT INTO shifts (status, starting_at, ending_at, created_at, updated_at)
                     SELECT CASE WHEN s < now() THEN 'confirmed' ELSE $3 END::shift_status, s, e,
                            least(now(), s - interval '14 days'), least(now(), s - interval '14 days')
                     FROM (SELECT ($1::timestamp AT TIME ZONE '${TIME_ZONE}') AS s,
                                  ($2::timestamp AT TIME ZONE '${TIME_ZONE}') AS e) t
                     RETURNING id, starting_at, status`,
                    [`${date} ${from}`, `${date} ${to}`, futureStatuses[future % futureStatuses.length]]);
                if (new Date(row.starting_at).getTime() > now) future++;
                // Bekræftede og ventende vagter har to tutorer. Ledige og afviste har ingen
                const staffed = row.status === 'confirmed' || row.status === 'pending';
                const n = shifts.length;
                const shiftTutors = staffed ? [tutors[(2 * n) % tutors.length], tutors[(2 * n + 1) % tutors.length]] : [];
                shifts.push({ id: row.id, start: new Date(row.starting_at), status: row.status, tutors: shiftTutors });
            }
        }
    }
    await insertMany(m, 'swat_tutor_shift', ['swat_tutor_fk', 'shift_fk'],
        shifts.flatMap((s) => s.tutors.map((t) => [t, s.id])));

    // 5. Bookinger: undervisere booker tutorer til en time i en vagt med tutorer
    const staffedShifts = shifts.filter((s) => s.tutors.length > 0);
    const bookingTutors: unknown[][] = [];
    for (let i = 0; i < 22; i++) {
        const shift = staffedShifts[(i * 5) % staffedShifts.length];
        const past = shift.start.getTime() < now;
        const status = i % 7 === 6 ? 'declined' : past || shift.status === 'confirmed' ? 'confirmed' : 'pending';
        const createdAt = new Date(Math.min(now, shift.start.getTime() - 7 * DAY));
        const bookingId = await insertOne(m,
            `INSERT INTO bookings (room, lector_fk, shift_fk, status, material, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $6) RETURNING id`,
            [ROOMS[i % ROOMS.length], lectors[i % lectors.length], shift.id, status, MATERIALS[i % MATERIALS.length], createdAt]);
        // Bekræftet: begge vagtens tutorer. Ventende: én foreslået. Afvist: ingen
        const chosen = status === 'confirmed' ? shift.tutors : status === 'pending' ? shift.tutors.slice(0, 1) : [];
        bookingTutors.push(...chosen.map((t) => [bookingId, t]));
    }
    await insertMany(m, 'users_booking', ['booking_fk', 'swat_tutor_fk'], bookingTutors);

    // 6. Køen: 26 afsluttede henvendelser i tidligere vagter og 4 i køen lige nu
    const pastShifts = shifts.filter((s) => s.start.getTime() < now && s.tutors.length > 0);
    const queueRows: unknown[][] = [];
    for (let i = 0; i < 26; i++) {
        const shift = pastShifts[i % pastShifts.length];
        const createdAt = new Date(shift.start.getTime() + (20 + ((i * 37) % 140)) * 60 * 1000);
        const declined = i % 6 === 5; // den studerende gik, før der var hjælp
        queueRows.push([students[i % students.length], declined ? null : shift.tutors[i % 2], QUEUE_INFO[i % QUEUE_INFO.length],
            declined ? 'declined' : 'done', createdAt, new Date(createdAt.getTime() + 15 * 60 * 1000)]);
    }
    for (let i = 0; i < 4; i++) {
        const createdAt = new Date(now - (30 - i * 7) * 60 * 1000);
        const helped = i < 2; // de to første er i gang med at få hjælp
        queueRows.push([students[(26 + i) % students.length], helped ? tutors[i] : null, QUEUE_INFO[(26 + i) % QUEUE_INFO.length],
            helped ? 'confirmed' : 'pending', createdAt, createdAt]);
    }
    await insertMany(m, 'queues', ['student_fk', 'assigned_swat_tutor_fk', 'info', 'status', 'created_at', 'updated_at'], queueRows);
}

async function main() {
    if (process.env.NEON_BRANCH === 'production') {
        throw new Error('Seed må ikke køre på Neons production-branch. Brug en dev-branch: neon checkout dev --create');
    }
    await dataSource.initialize();
    try {
        const [{ exists }] = await dataSource.query(
            'SELECT EXISTS (SELECT 1 FROM users WHERE lower(email) = lower($1)) AS exists', [USERS[0][3]]);
        if (exists) {
            console.log('Seed-data findes allerede. Intet er ændret.');
            return;
        }
        await dataSource.transaction(seed);

        const counts: { tabel: string; rows: number }[] = await dataSource.query(`
            SELECT 'users' AS tabel, count(*)::int AS rows FROM users
            UNION ALL SELECT 'competences', count(*)::int FROM competences
            UNION ALL SELECT 'shifts', count(*)::int FROM shifts
            UNION ALL SELECT 'bookings', count(*)::int FROM bookings
            UNION ALL SELECT 'queues', count(*)::int FROM queues
            UNION ALL SELECT 'swat_tutor_competences', count(*)::int FROM swat_tutor_competences
            UNION ALL SELECT 'swat_tutor_shift', count(*)::int FROM swat_tutor_shift
            UNION ALL SELECT 'users_booking', count(*)::int FROM users_booking`);
        console.log('Seed færdig. Rækker i alt pr. tabel:');
        console.table(counts);
        console.log('Log ind som fx mhol@example.com (admin), heth@example.com (underviser) eller');
        console.log('victor.andersen@stud.example.com (studerende). Passwordet står i TEST_PASSWORD i seed.ts.');
    } finally {
        await dataSource.destroy();
    }
}

await main();
