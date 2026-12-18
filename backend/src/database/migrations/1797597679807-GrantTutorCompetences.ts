import { MigrationInterface, QueryRunner } from "typeorm";

export class GrantTutorCompetences1797597679807 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Appen må give og tage kompetencer fra tutorer. Selve kompetencerne (competences) kan den kun læse
        await queryRunner.query(`GRANT INSERT, DELETE ON swat_tutor_competences TO swat_app`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`REVOKE INSERT, DELETE ON swat_tutor_competences FROM swat_app`);
    }
}
