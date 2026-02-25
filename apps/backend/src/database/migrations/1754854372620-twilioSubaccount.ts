import { MigrationInterface, QueryRunner } from 'typeorm';

export class TwilioSubaccount1754854372620 implements MigrationInterface {
  name = 'TwilioSubaccount1754854372620';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "twilio_phone_numbers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "subaccount_id" uuid, "e164" character varying, "country" character varying, "region" character varying, "area_code" character varying, "type" character varying, "status" character varying DEFAULT 'active', "is_company_number" boolean NOT NULL DEFAULT false, "is_default" boolean NOT NULL DEFAULT false, "is_special" boolean NOT NULL DEFAULT false, "is_deleted" boolean NOT NULL DEFAULT false, "capabilities" jsonb, "twilio_sid" character varying NOT NULL, "purchase_date" TIMESTAMP NOT NULL, "renewal_date" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_6e41c76a5b9bc3d72fed6098847" UNIQUE ("twilio_sid"), CONSTRAINT "PK_134c0896eed7a0c39f3893f5d84" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "twilio_subaccounts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid, "sid" character varying NOT NULL, "auth_token_encrypted" character varying, "api_key_sid" character varying, "api_key_secret_encrypted" character varying, "twiml_app_sid" character varying, "friendly_name" character varying, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_e45c30df8c563bab69cce29dd84" UNIQUE ("sid"), CONSTRAINT "UQ_71c9bc0c9290aacc3558e5befab" UNIQUE ("twiml_app_sid"), CONSTRAINT "REL_7603b26a0623bef730909cf9df" UNIQUE ("user_id"), CONSTRAINT "PK_1747042b23f2be2dc83d6646f50" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "twilio_phone_numbers" ADD CONSTRAINT "FK_08f53588b3ac7c9dc4fc995fab0" FOREIGN KEY ("subaccount_id") REFERENCES "twilio_subaccounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "twilio_subaccounts" ADD CONSTRAINT "FK_7603b26a0623bef730909cf9df5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "twilio_subaccounts" DROP CONSTRAINT "FK_7603b26a0623bef730909cf9df5"`);
    await queryRunner.query(`ALTER TABLE "twilio_phone_numbers" DROP CONSTRAINT "FK_08f53588b3ac7c9dc4fc995fab0"`);
    await queryRunner.query(`DROP TABLE "twilio_subaccounts"`);
    await queryRunner.query(`DROP TABLE "twilio_phone_numbers"`);
  }
}
