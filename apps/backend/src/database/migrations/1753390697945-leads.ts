import { MigrationInterface, QueryRunner } from 'typeorm';

export class Leads1753390697945 implements MigrationInterface {
  name = 'Leads1753390697945';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "leads" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying, "phone" character varying, "email" character varying, "street" character varying, "city" character varying, "state" character varying, "zip" character varying, "birthday" date, "quote_status" character varying, "local_time" character varying, "notes" text, "age" integer, "country" character varying, "custom_fields" jsonb, "vendor" character varying, "disposition_tags" jsonb, "exclude_from_sms_drips" boolean, "exclude_from_email_drips" boolean, "send_initial_text_timing" character varying, "received_on" TIMESTAMP, "source" character varying, "transferred_on" TIMESTAMP, "sale_amount" numeric, "commission" numeric, "cost_for_lead" numeric, "call_status" character varying, "transfer_status" character varying, "scheduled_text_send_at" TIMESTAMP, "scheduled_email_send_at" TIMESTAMP, "text_status" character varying NOT NULL DEFAULT 'not_scheduled', "email_status" character varying NOT NULL DEFAULT 'not_scheduled', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" uuid, "created_by" uuid, CONSTRAINT "PK_cd102ed7a9a4ca7d4d8bfeba406" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "leads" ADD CONSTRAINT "FK_3e1b3f24e7d9a8d07c586ace1b2" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "leads" ADD CONSTRAINT "FK_c99cd25033cfe84de5cdf790754" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "leads" DROP CONSTRAINT "FK_c99cd25033cfe84de5cdf790754"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP CONSTRAINT "FK_3e1b3f24e7d9a8d07c586ace1b2"`);
    await queryRunner.query(`DROP TABLE "leads"`);
  }
}
