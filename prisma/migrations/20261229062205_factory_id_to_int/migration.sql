-- Les anciens id (cuid) ne sont pas convertibles en nombres : on repart de zéro.
DELETE FROM "Factory";

ALTER TABLE "ProductionLine" DROP CONSTRAINT "ProductionLine_factoryId_fkey";

CREATE SEQUENCE "Factory_id_seq" AS INTEGER;
ALTER TABLE "Factory" ALTER COLUMN "id" TYPE INTEGER USING "id"::INTEGER;
ALTER TABLE "Factory" ALTER COLUMN "id" SET DEFAULT nextval('"Factory_id_seq"');
ALTER SEQUENCE "Factory_id_seq" OWNED BY "Factory"."id";

ALTER TABLE "ProductionLine" ALTER COLUMN "factoryId" TYPE INTEGER USING "factoryId"::INTEGER;
ALTER TABLE "ProductionLine" ADD CONSTRAINT "ProductionLine_factoryId_fkey" FOREIGN KEY ("factoryId") REFERENCES "Factory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
