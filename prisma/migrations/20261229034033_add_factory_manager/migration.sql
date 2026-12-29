-- AlterTable
ALTER TABLE "Factory" ADD COLUMN     "managerId" TEXT;

-- CreateIndex
CREATE INDEX "Factory_managerId_idx" ON "Factory"("managerId");

-- AddForeignKey
ALTER TABLE "Factory" ADD CONSTRAINT "Factory_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
