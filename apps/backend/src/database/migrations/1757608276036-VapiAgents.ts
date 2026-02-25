import { MigrationInterface, QueryRunner } from 'typeorm';

export class VapiAgents1757608276036 implements MigrationInterface {
  name = 'VapiAgents1757608276036';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "vapi_agents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "modal_provider" character varying, "modal" character varying, "prompt" character varying, "voice" character varying, "voice_provider" character varying, "first_message" character varying, "is_recording" boolean, "temperature" numeric(2,1), "created_by" uuid, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1f108cda4265a4740b39e0ae558" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "vapi_agents" ADD CONSTRAINT "FK_ee4baf9047f6af9cc475f6897a3" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
    await queryRunner.query(`ALTER TABLE "leads" ADD "agent_id" uuid`);
    await queryRunner.query(`ALTER TABLE "leads" ADD "schedule_time" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "leads" ADD "vapi_call_id" character varying`);
    await queryRunner.query(
      `ALTER TABLE "leads" ADD CONSTRAINT "FK_5cc5a85430f5b3a9e5c0f762c83" FOREIGN KEY ("agent_id") REFERENCES "vapi_agents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "leads" DROP CONSTRAINT "FK_5cc5a85430f5b3a9e5c0f762c83"`);
    await queryRunner.query(`ALTER TABLE "vapi_agents" DROP CONSTRAINT "FK_ee4baf9047f6af9cc475f6897a3"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "agent_id"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "schedule_time"`);
    await queryRunner.query(`ALTER TABLE "leads" DROP COLUMN "vapi_call_id"`);
    await queryRunner.query(`DROP TABLE "vapi_agents"`);
  }
}
