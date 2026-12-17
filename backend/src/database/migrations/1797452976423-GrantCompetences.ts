import { MigrationInterface, QueryRunner } from "typeorm";

export class GrantCompetences1797452976423 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Appen må læse kompetencer, men ikke ændre dem
        await queryRunner.query(`GRANT SELECT ON competences, swat_tutor_competences TO swat_app`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`REVOKE SELECT ON competences, swat_tutor_competences FROM swat_app`);
    }

}
