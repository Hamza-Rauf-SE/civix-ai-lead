import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddedActionsInAutomatedAction1760027361019 implements MigrationInterface {
  name = 'AddedActionsInAutomatedAction1760027361019';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "automated_actions" ADD "disposition_tag_ids" jsonb`);
    await queryRunner.query(`ALTER TABLE "automated_actions" ADD "pipeline_id" character varying`);
    await queryRunner.query(`ALTER TABLE "automated_actions" ADD "notes_text" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "automated_actions" DROP COLUMN "notes_text"`);
    await queryRunner.query(`ALTER TABLE "automated_actions" DROP COLUMN "pipeline_id"`);
    await queryRunner.query(`ALTER TABLE "automated_actions" DROP COLUMN "disposition_tag_ids"`);
  }
}
