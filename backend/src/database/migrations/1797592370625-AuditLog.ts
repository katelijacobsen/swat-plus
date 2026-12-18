import { MigrationInterface, QueryRunner } from "typeorm";

export class AuditLog1797592370625 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE audit_log (
                                       id          integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                       actor_fk    integer      NOT NULL REFERENCES users (id),
                                       action      varchar(50)  NOT NULL,
                                       entity_type varchar(50)  NOT NULL,
                                       entity_id   integer      NOT NULL,
                                       before_data jsonb,
                                       after_data  jsonb,
                                       created_at  timestamptz  NOT NULL DEFAULT now()
            )
        `);
        await queryRunner.query(`CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id)`);

        // Appen må læse og tilføje. Den må aldrig rette eller slette >:(
        await queryRunner.query(`GRANT SELECT, INSERT ON audit_log TO swat_app`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE audit_log`);
    }
}
