import { MigrationInterface, QueryRunner } from 'typeorm';

export class QueuePermission1797603262856 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `GRANT SELECT, INSERT, UPDATE ON queues TO swat_app`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `REVOKE SELECT, INSERT, UPDATE ON queues FROM swat_app`,
    );
  }
}
