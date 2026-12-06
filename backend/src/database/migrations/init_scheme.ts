import { MigrationInterface, QueryRunner} from "typeorm";

export class InitScheme implements MigrationInterface {
    // TypeORM bruger de sidste 13 cifre (tidspunktet fra migration:create) til rækkefølgen.
    // Ret aldrig navnet, når migrationen er kørt: det står i tabellen migrations.
    name = "InitScheme1796570799151";

    public async up(queryRunner: QueryRunner): Promise<void>{
    // 1. Holder opdateret ved hver UPDATE
        await queryRunner.query(`
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
    `);

        // 2. Enum-typerne: faste lister fra diagrammet
        await queryRunner.query(`
        -- What a user is. The Policies matrix (what each role may do) is checked in the backend.
        CREATE TYPE user_type      AS ENUM ('admin', 'coordinator', 'tutor', 'lector', 'student');
        CREATE TYPE shift_status   AS ENUM ('unassigned', 'pending', 'declined', 'confirmed');
        CREATE TYPE booking_status AS ENUM ('pending', 'declined', 'confirmed');
        CREATE TYPE queue_status   AS ENUM ('pending', 'declined', 'confirmed', 'done');
    `);
        // 3. Opslagstabel: hvad en SWAT-tutor kan hjælpe med
        await queryRunner.query(`
        -- competences: what a SWAT tutor can help with (Git, Figma, ...)
        CREATE TABLE competences (
          id    integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          title varchar(20) NOT NULL UNIQUE
        );
    `);
        // 4. Entiteter: users, shifts, bookings og queues med indekser
        await queryRunner.query(`
        -- users: students, SWAT tutors, the coordinator, lecturers and the admin.
        -- Moving the coordinator role to another tutor is one UPDATE of user_type.
        CREATE TABLE users (
          id              integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          uuid            uuid         NOT NULL DEFAULT uuidv7() UNIQUE,  -- uuidv7() is built into PostgreSQL 18
          user_type       user_type    NOT NULL,
          firstname       varchar(50)  NOT NULL,
          lastname        varchar(50)  NOT NULL,
          created_at      timestamptz  NOT NULL DEFAULT now(),
          updated_at      timestamptz  NOT NULL DEFAULT now(),
          deleted_at      timestamptz,                                    -- soft delete
          email           varchar(50)  NOT NULL,
          hashed_password varchar(255) NOT NULL,
          mobile_number   varchar(8),
          CONSTRAINT users_mobile_number_8_digits CHECK (mobile_number ~ '^[0-9]{8}$')
        );

        -- Unique email (case-insensitive) among users who are not deleted.
        -- The backend recognises this name and answers 409.
        CREATE UNIQUE INDEX users_email_unique ON users (lower(email)) WHERE deleted_at IS NULL;

        CREATE TABLE shifts (
          id          integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          status      shift_status NOT NULL DEFAULT 'unassigned',
          starting_at timestamptz  NOT NULL,
          ending_at   timestamptz  NOT NULL,
          created_at  timestamptz  NOT NULL DEFAULT now(),
          updated_at  timestamptz  NOT NULL DEFAULT now(),
          deleted_at  timestamptz,
          CONSTRAINT shifts_end_after_start CHECK (ending_at > starting_at)
        );
        CREATE INDEX shifts_starting_at_idx ON shifts (starting_at);

        -- bookings: a lecturer books SWAT tutors for a class during one shift
        CREATE TABLE bookings (
          id         integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          room       varchar(10),
          lector_fk  integer        NOT NULL REFERENCES users (id),
          shift_fk   integer        NOT NULL REFERENCES shifts (id),
          status     booking_status NOT NULL DEFAULT 'pending',
          created_at timestamptz    NOT NULL DEFAULT now(),
          updated_at timestamptz    NOT NULL DEFAULT now(),
          deleted_at timestamptz,
          material   text
        );
        CREATE INDEX bookings_lector_fk_idx ON bookings (lector_fk);
        CREATE INDEX bookings_shift_fk_idx  ON bookings (shift_fk);

        -- queues: one row each time a student joins the digital queue.
        -- Two foreign keys to users: the student, and the tutor who helps (NULL until assigned).
        CREATE TABLE queues (
          id                     integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          student_fk             integer      NOT NULL REFERENCES users (id),
          assigned_swat_tutor_fk integer      REFERENCES users (id),
          info                   varchar(200),
          status                 queue_status NOT NULL DEFAULT 'pending',
          created_at             timestamptz  NOT NULL DEFAULT now(),
          updated_at             timestamptz  NOT NULL DEFAULT now(),
          deleted_at             timestamptz
        );
        CREATE INDEX queues_student_fk_idx             ON queues (student_fk);
        CREATE INDEX queues_assigned_swat_tutor_fk_idx ON queues (assigned_swat_tutor_fk);
    `);
        // 5. Koblingstabeller
        await queryRunner.query(`
        -- One SWAT tutor has many competences; one competence is held by many tutors
        CREATE TABLE swat_tutor_competences (
          id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          swat_tutor_fk integer NOT NULL REFERENCES users (id)       ON DELETE CASCADE,
          competence_fk integer NOT NULL REFERENCES competences (id) ON DELETE CASCADE,
          UNIQUE (swat_tutor_fk, competence_fk)
        );

        -- One SWAT tutor is assigned to many shifts; one shift has many tutors
        CREATE TABLE swat_tutor_shift (
          id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          swat_tutor_fk integer NOT NULL REFERENCES users (id)  ON DELETE CASCADE,
          shift_fk      integer NOT NULL REFERENCES shifts (id) ON DELETE CASCADE,
          UNIQUE (swat_tutor_fk, shift_fk)
        );
        CREATE INDEX swat_tutor_shift_shift_fk_idx ON swat_tutor_shift (shift_fk);

        -- One booking has many SWAT tutors; one SWAT tutor has many bookings
        CREATE TABLE users_booking (
          id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          booking_fk    integer NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
          swat_tutor_fk integer NOT NULL REFERENCES users (id),
          UNIQUE (booking_fk, swat_tutor_fk)
        );
        CREATE INDEX users_booking_swat_tutor_fk_idx ON users_booking (swat_tutor_fk);
    `);
        // 6. Triggere, der kalder set_updated_at()
        await queryRunner.query(`
        CREATE TRIGGER users_set_updated_at    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
        CREATE TRIGGER shifts_set_updated_at   BEFORE UPDATE ON shifts   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
        CREATE TRIGGER bookings_set_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION set_updated_at();
        CREATE TRIGGER queues_set_updated_at   BEFORE UPDATE ON queues   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    `);
        // 7. Seed: kompetencer fra scenariet
        await queryRunner.query(`
        INSERT INTO competences (title) VALUES
          ('Coding'), ('Design'), ('Git'), ('Figma'), ('VS Code');
    `);

        // 8. swat_app (fra database/init) må læse, oprette og rette brugere
        await queryRunner.query(`
        GRANT SELECT, INSERT, UPDATE ON users TO swat_app;
    `);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Omvendt rækkefølge af up(). Al data i tabellerne forsvinder.
        await queryRunner.query(`
        -- 1. Koblingstabellerne (de peger på andre tabeller)
        DROP TABLE users_booking;
        DROP TABLE swat_tutor_shift;
        DROP TABLE swat_tutor_competences;
        -- 2. Tabeller, der peger på users og shifts
        DROP TABLE queues;
        DROP TABLE bookings;
        -- 3. Tabeller, som ingen peger på længere
        DROP TABLE shifts;
        DROP TABLE users;
        DROP TABLE competences;
        -- 4. Typerne (bruges ikke længere af nogen kolonne)
        DROP TYPE queue_status;
        DROP TYPE booking_status;
        DROP TYPE shift_status;
        DROP TYPE user_type;
        -- 5. Funktionen (triggerne forsvandt med tabellerne)
        DROP FUNCTION set_updated_at();
    `);
    }
}