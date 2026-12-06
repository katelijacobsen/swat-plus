import { MigrationInterface, QueryRunner } from "typeorm";

export class InternationalPhoneNumbers1796574937922 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Expand: ny kolonne til internationale numre (+ og 8-15 cifre)
        await queryRunner.query(`
            ALTER TABLE users ADD COLUMN phone_number varchar(16)
              CONSTRAINT users_phone_number_e164 CHECK (phone_number ~ '^[+][1-9][0-9]{7,14}$');
        `);

        // 2. Flyt data: de gamle numre er danske, så de får +45 foran
        await queryRunner.query(`
            UPDATE users SET phone_number = '+45' || mobile_number WHERE mobile_number IS NOT NULL;
        `);

        // 3. Contract: den gamle kolonne fjernes. Dens CHECK forsvinder med den
        await queryRunner.query(`
            ALTER TABLE users DROP COLUMN mobile_number;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 0. Stop, hvis et nummer ikke er dansk. Det kan ikke blive til 8 cifre igen
        const [{ antal }] = await queryRunner.query(`
            SELECT count(*)::int AS antal FROM users
            WHERE phone_number IS NOT NULL AND phone_number !~ '^[+]45[0-9]{8}$';
        `);
        if (antal > 0) {
            throw new Error(`Kan ikke rulle tilbage: ${antal} nummer/numre er ikke danske (+45 og 8 cifre)`);
        }

        // 1. Den gamle kolonne igen, med samme navn og CHECK som i InitScheme
        await queryRunner.query(`
            ALTER TABLE users ADD COLUMN mobile_number varchar(8)
              CONSTRAINT users_mobile_number_8_digits CHECK (mobile_number ~ '^[0-9]{8}$');
        `);

        // 2. Flyt data tilbage: fjern de 3 første tegn (+45)
        await queryRunner.query(`
            UPDATE users SET mobile_number = substring(phone_number FROM 4) WHERE phone_number IS NOT NULL;
        `);

        // 3. Den nye kolonne fjernes. Dens CHECK forsvinder med den
        await queryRunner.query(`
            ALTER TABLE users DROP COLUMN phone_number;
        `);
    }

}
