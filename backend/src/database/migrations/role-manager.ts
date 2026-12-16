import { MigrationInterface, QueryRunner } from "typeorm";

export class roleManager1797348179831 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            GRANT SELECT, INSERT, UPDATE ON shifts TO swat_app;
            GRANT SELECT, INSERT, DELETE ON swat_tutor_shift TO swat_app;
        `);
    };
    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
        REVOKE SELECT, INSERT, UPDATE ON shifts FROM swat_app;
        REVOKE SELECT, INSERT, DELETE ON swat_tutor_shift FROM swat_app;
    `);
    }
}

