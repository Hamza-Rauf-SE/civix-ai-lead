import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatePhoneNumbers1755548178274 implements MigrationInterface {
  name = 'UpdatePhoneNumbers1755548178274';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "twilio_phone_numbers" ADD "vapi_phone_number" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "twilio_phone_numbers" DROP COLUMN "vapi_phone_number"`);
  }
}
