-- CreateEnum
CREATE TYPE "Locale" AS ENUM ('uk', 'en');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "locale" "Locale" NOT NULL DEFAULT 'uk';
