import { MigrationInterface, QueryRunner } from "typeorm";

export class NoDoubleBooking1797449043930 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Gør det muligt at bruge = på et heltal i et GiST-indeks
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);

        // Hver tildeling får sin egen kopi af vagtens tidsrum
        await queryRunner.query(`ALTER TABLE swat_tutor_shift ADD COLUMN period tstzrange`);

        //Udfyld de tildelinger, der allerede findes
        await queryRunner.query(`
            UPDATE swat_tutor_shift a
            SET period = tstzrange(s.starting_at, s.ending_at)
            FROM shifts s
            WHERE s.id = a.shift_fk AND s.deleted_at IS NULL
        `);

        //Samme tutor må ikke have to tidsrum, der overlapper
        await queryRunner.query(`
            ALTER TABLE swat_tutor_shift
                ADD CONSTRAINT swat_tutor_shift_no_overlap
                EXCLUDE USING gist (swat_tutor_fk WITH =, period WITH &&)
        `);

        // Sæt period, når en tildeling oprettes eller rettes
        await queryRunner.query(`
            CREATE FUNCTION set_assignment_period() RETURNS trigger AS $$
            BEGIN
                SELECT CASE WHEN deleted_at IS NULL THEN tstzrange(starting_at, ending_at) END
                INTO NEW.period
                FROM shifts WHERE id = NEW.shift_fk
                FOR SHARE;
                RETURN NEW;
            END
            $$ LANGUAGE plpgsql
        `);
        await queryRunner.query(`
            CREATE TRIGGER swat_tutor_shift_set_period
                BEFORE INSERT OR UPDATE ON swat_tutor_shift
                FOR EACH ROW EXECUTE FUNCTION set_assignment_period()
        `);

        // Når en vagt flyttes eller slettes: rør tildelingerne, så period regnes ud igen
        await queryRunner.query(`
            CREATE FUNCTION sync_assignment_periods() RETURNS trigger AS $$
            BEGIN
                UPDATE swat_tutor_shift SET period = NULL WHERE shift_fk = NEW.id;
                RETURN NULL;
            END
            $$ LANGUAGE plpgsql
        `);
        await queryRunner.query(`
            CREATE TRIGGER shifts_sync_assignment_periods
                AFTER UPDATE OF starting_at, ending_at, deleted_at ON shifts
                FOR EACH ROW EXECUTE FUNCTION sync_assignment_periods()
        `);

        // Appens databasebruger skal have lov til triggerens UPDATE
        await queryRunner.query(`GRANT UPDATE (period) ON swat_tutor_shift TO swat_app`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TRIGGER shifts_sync_assignment_periods ON shifts`);
        await queryRunner.query(`DROP TRIGGER swat_tutor_shift_set_period ON swat_tutor_shift`);
        await queryRunner.query(`DROP FUNCTION sync_assignment_periods()`);
        await queryRunner.query(`DROP FUNCTION set_assignment_period()`);
        await queryRunner.query(`ALTER TABLE swat_tutor_shift DROP CONSTRAINT swat_tutor_shift_no_overlap`);
        await queryRunner.query(`ALTER TABLE swat_tutor_shift DROP COLUMN period`);
        // btree_gist bliver liggende, da andet kan være begyndt at bruge den
    }

}
