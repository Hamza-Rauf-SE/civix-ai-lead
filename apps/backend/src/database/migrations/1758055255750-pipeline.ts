import { MigrationInterface, QueryRunner } from 'typeorm';

export class Pipeline1758055255750 implements MigrationInterface {
  name = 'Pipeline1758055255750';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "pipelines" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "schedule_date_time" TIMESTAMP NOT NULL, "agent_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "REL_e527feb6e659bfb7c5611455b3" UNIQUE ("agent_id"), CONSTRAINT "PK_e38ea171cdfad107c1f3db2c036" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "lead_pipeline" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lead_id" uuid NOT NULL, "pipeline_id" uuid NOT NULL, "assigned_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d47aa57605f90b323c6af11272e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "pipelines" ADD CONSTRAINT "FK_e527feb6e659bfb7c5611455b38" FOREIGN KEY ("agent_id") REFERENCES "vapi_agents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "lead_pipeline" ADD CONSTRAINT "FK_b283d148c8886c91efcf5bd7c66" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "lead_pipeline" ADD CONSTRAINT "FK_2d233b63bcfa099c97a0764e208" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "lead_pipeline" DROP CONSTRAINT "FK_2d233b63bcfa099c97a0764e208"`);
    await queryRunner.query(`ALTER TABLE "lead_pipeline" DROP CONSTRAINT "FK_b283d148c8886c91efcf5bd7c66"`);
    await queryRunner.query(`ALTER TABLE "pipelines" DROP CONSTRAINT "FK_e527feb6e659bfb7c5611455b38"`);
    await queryRunner.query(`DROP TABLE "lead_pipeline"`);
    await queryRunner.query(`DROP TABLE "pipelines"`);
  }
}
