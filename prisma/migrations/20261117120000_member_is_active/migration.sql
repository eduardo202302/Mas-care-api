-- A user can be deactivated per organization without deleting the account or its history.
ALTER TABLE "member" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true;
