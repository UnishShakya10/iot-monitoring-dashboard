-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "fanSpeed" TEXT,
ADD COLUMN     "mode" TEXT,
ADD COLUMN     "powerConsumption" DOUBLE PRECISION,
ADD COLUMN     "targetTemperature" DOUBLE PRECISION;
