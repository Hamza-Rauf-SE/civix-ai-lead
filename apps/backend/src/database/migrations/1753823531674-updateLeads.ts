import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateLeads1753823531674 implements MigrationInterface {
  name = 'UpdateLeads1753823531674';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "leads" ADD "last_sms_sent" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "leads" ADD "last_called" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "leads" ADD "number_of_calls" integer`);
    await queryRunner.query(`ALTER TABLE "leads" ADD "lead_status" character varying DEFAULT 'active'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "lead_status"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "number_of_calls"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "last_called"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "last_sms_sent"`);
  }
}
