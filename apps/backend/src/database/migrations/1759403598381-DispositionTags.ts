import { MigrationInterface, QueryRunner } from 'typeorm';

export class DispositionTags1759403598381 implements MigrationInterface {
  name = 'DispositionTags1759403598381';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."automated_actions_sms_schedule_time_enum" AS ENUM('immediately', 'scheduled')`
    );
    await queryRunner.query(
      `CREATE TABLE "automated_actions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "action_types" jsonb, "sms_schedule_time" "public"."automated_actions_sms_schedule_time_enum" DEFAULT 'immediately', "sms_text" text, "email_subject" text, "email_body" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_89afa7bed323e06162f0dfb6b17" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "disposition_tags" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "background_color" character varying, "font_color" character varying, "automated_action_id" uuid, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b9e17b13429509609d55e84631f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "lead_disposition_tags" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lead_id" uuid NOT NULL, "disposition_tag_id" uuid NOT NULL, "assigned_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_bff397a3809d6121c2ee7c29252" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "disposition_tags" ADD CONSTRAINT "FK_2ed997f6bbafeb3851bfc79fe45" FOREIGN KEY ("automated_action_id") REFERENCES "automated_actions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "lead_disposition_tags" ADD CONSTRAINT "FK_a3a3d960a589ce63c77ca8612a8" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "lead_disposition_tags" ADD CONSTRAINT "FK_90a4eaf9be73faee4d8e3126544" FOREIGN KEY ("disposition_tag_id") REFERENCES "disposition_tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "lead_disposition_tags" DROP CONSTRAINT "FK_90a4eaf9be73faee4d8e3126544"`);
    await queryRunner.query(`ALTER TABLE "lead_disposition_tags" DROP CONSTRAINT "FK_a3a3d960a589ce63c77ca8612a8"`);
    await queryRunner.query(`ALTER TABLE "disposition_tags" DROP CONSTRAINT "FK_2ed997f6bbafeb3851bfc79fe45"`);
    await queryRunner.query(`DROP TABLE "lead_disposition_tags"`);
    await queryRunner.query(`DROP TABLE "disposition_tags"`);
    await queryRunner.query(`DROP TABLE "automated_actions"`);
    await queryRunner.query(`DROP TYPE "public"."automated_actions_sms_schedule_time_enum"`);
  }
}
