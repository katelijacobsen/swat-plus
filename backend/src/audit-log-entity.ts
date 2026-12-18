import {Column, CreateDateColumn, Entity, PrimaryGeneratedColumn} from "typeorm";

// Én række = én ændring. Rækker bliver kun tilføjet, aldrig rettet eller slettet
@Entity('audit_log')
export class AuditLogEntity {
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id: number;

    // Hvem gjorde det
    @Column({name: 'actor_fk', type: 'integer'})
    actorId: number;

    // Hvad skete der, fx 'user.create'
    @Column({type: 'varchar', length: 50})
    action: string;

    // Hvilken slags ting og hvilken af dem. Ingen fremmednøgle, for typen varierer
    @Column({name: 'entity_type', type: 'varchar', length: 50})
    entityType: string;

    @Column({name: 'entity_id', type: 'integer'})
    entityId: number;

    // Før og efter. NULL ved oprettelse og sletning
    @Column({name: 'before_data', type: 'jsonb', nullable: true})
    before: Record<string, unknown> | null;

    @Column({name: 'after_data', type: 'jsonb', nullable: true})
    after: Record<string, unknown> | null;

    @CreateDateColumn({name: 'created_at', type: 'timestamptz'})
    createdAt: Date;
}