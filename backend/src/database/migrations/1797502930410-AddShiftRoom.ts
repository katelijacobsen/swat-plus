import { MigrationInterface, QueryRunner } from "typeorm";

export class AddShiftRoom1797502930410 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE shifts ADD COLUMN room varchar(10)`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE shifts DROP COLUMN room`)
    }

}
