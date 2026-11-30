-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "brightness" INTEGER,
ADD COLUMN     "isOn" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "position" INTEGER,
ADD COLUMN     "room" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'sensor',
ADD COLUMN     "value" TEXT;
