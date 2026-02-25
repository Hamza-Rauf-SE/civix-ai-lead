import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateAutomatedAction1761680801241 implements MigrationInterface {
  name = 'UpdateAutomatedAction1761680801241';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."automated_actions_sms_schedule_time_enum" RENAME TO "automated_actions_sms_schedule_time_enum_old"`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."automated_actions_sms_schedule_time_enum" AS ENUM('immediately', '5_minutes', '15_minutes', '30_minutes', '1_hour', '2_hours', '4_hours', '8_hours', '12_hours', '24_hours')`
    );
    await queryRunner.query(`ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" DROP DEFAULT`);
    await queryRunner.query(
      `ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" TYPE "public"."automated_actions_sms_schedule_time_enum" USING "sms_schedule_time"::"text"::"public"."automated_actions_sms_schedule_time_enum"`
    );
    await queryRunner.query(
      `ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" SET DEFAULT 'immediately'`
    );
    await queryRunner.query(`DROP TYPE "public"."automated_actions_sms_schedule_time_enum_old"`);
  } 

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."automated_actions_sms_schedule_time_enum_old" AS ENUM('immediately', 'scheduled')`
    );
    await queryRunner.query(`ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" DROP DEFAULT`);
    await queryRunner.query(
      `ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" TYPE "public"."automated_actions_sms_schedule_time_enum_old" USING "sms_schedule_time"::"text"::"public"."automated_actions_sms_schedule_time_enum_old"`
    );
    await queryRunner.query(
      `ALTER TABLE "automated_actions" ALTER COLUMN "sms_schedule_time" SET DEFAULT 'immediately'`
    );
    await queryRunner.query(`DROP TYPE "public"."automated_actions_sms_schedule_time_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."automated_actions_sms_schedule_time_enum_old" RENAME TO "automated_actions_sms_schedule_time_enum"`
    );
  }
}
