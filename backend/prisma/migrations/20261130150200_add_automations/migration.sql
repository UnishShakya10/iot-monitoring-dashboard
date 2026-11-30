CREATE TABLE "Automation" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "triggerType" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "scheduleTime" TEXT,
    "timeZone" TEXT,
    "sourceDeviceId" INTEGER,
    "threshold" DOUBLE PRECISION,
    "lastConditionMet" BOOLEAN NOT NULL DEFAULT false,
    "lastScheduledDate" TEXT,
    "lastTriggeredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Automation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AutomationAction" (
    "id" SERIAL NOT NULL,
    "automationId" INTEGER NOT NULL,
    "deviceId" INTEGER NOT NULL,
    "actionType" TEXT NOT NULL,
    "powerState" BOOLEAN,
    "value" DOUBLE PRECISION,
    "stringValue" TEXT,

    CONSTRAINT "AutomationAction_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Automation_userId_idx" ON "Automation"("userId");
CREATE INDEX "AutomationAction_deviceId_idx" ON "AutomationAction"("deviceId");

ALTER TABLE "Automation"
ADD CONSTRAINT "Automation_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Automation"
ADD CONSTRAINT "Automation_sourceDeviceId_fkey"
FOREIGN KEY ("sourceDeviceId") REFERENCES "Device"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AutomationAction"
ADD CONSTRAINT "AutomationAction_automationId_fkey"
FOREIGN KEY ("automationId") REFERENCES "Automation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AutomationAction"
ADD CONSTRAINT "AutomationAction_deviceId_fkey"
FOREIGN KEY ("deviceId") REFERENCES "Device"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
