# Graph Report - Nueva carpeta  (2026-11-24)

## Corpus Check
- 298 files · ~186,929 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 1979 nodes · 5001 edges · 108 communities (98 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ee40756`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cycleTransitions.ts
- prisma
- OpenAPI Schema Definitions
- treatments/router.ts
- cycle-transitions.test.ts
- board/service.ts
- CI Pipeline
- API Contract — Autenticación y Recuperación de Contraseña
- Backup Automation
- auth.ts
- telegramProvider.ts
- Patient Management API
- Runtime Dependencies
- TypeScript Config
- Dev Tooling
- Build & DB Scripts
- README: Audit & Coverage Docs
- imports/router.ts
- Max Care API
- transfers.test.ts
- dashboard/router.ts
- sendNotice.ts
- Code Formatting Config
- custom-properties/service.ts
- stock.ts
- Postgres Backup Script
- Postgres Restore Script
- env.ts
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- toDateOnly
- @prisma/client
- medications/router.ts
- tasks/router.ts
- worker.ts
- roles/router.ts
- withTenant
- sendNotice.ts
- prisma.ts
- coverage.ts
- record
- automation/router.ts
- withTenant
- whatsappCloudProvider.ts
- bench-board.ts
- index.ts
- verify-pin.ts
- exports/router.ts
- phase13.test.ts
- package.json
- treatments-phase12.test.ts
- screen-permissions.test.ts
- Fase 2 · Tablero Kanban, existencias e incidencias
- webhooks/telegram.ts
- Fase 3: worker, avisos por WhatsApp y respuestas
- app.ts
- domain/inventory.ts
- incident.ts
- processInbound.ts
- system-roles.ts
- treatment.ts
- evaluatePatients
- message-template.ts
- users/router.ts
- ApiError
- reports-refills-flow-transfers.test.ts
- menu/router.ts
- `POST /api/v1/auth/forgot-password`
- Endpoints
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- maintenance.ts
- companies/router.ts
- doctors/router.ts
- menu-roles.test.ts
- messaging/router.ts
- telegram-provider.test.ts
- seed-test-roles.ts
- prisma
- createTreatment
- delivery.ts
- planNotices.ts
- reports.test.ts
- saved-view.ts
- dose-inventory.test.ts
- pagingFields
- branch.ts
- incidents/router.ts
- me.ts
- settingFor
- verify-numeric-id.ts
- doctors-medical-module.test.ts
- role-access.ts
- medicalCenter.ts
- eslint.config.js
- dashboard-metrics.ts
- company-link.ts
- external-purchase.ts
- ref_node_fs
- dotenv
- deal.ts
- transfer.ts
- cancelledStage.ts
- pipelines.test.ts

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 133 edges
2. `withTenant()` - 122 edges
3. `zod` - 82 edges
4. `puede()` - 68 edges
5. `@prisma/client` - 61 edges
6. `express` - 55 edges
7. `record()` - 48 edges
8. `vitest` - 44 edges
9. `resolveTenant()` - 43 edges
10. `prisma` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Probar con `FakeProvider` (sin enviar nada)` --references--> `FakeProvider`  [INFERRED]
  docs/phase3.md → src/infra/messaging/fakeProvider.ts
- `seedUser()` --calls--> `createPin()`  [EXTRACTED]
  prisma/seed.ts → src/infra/pin-crypto.ts
- `explain()` --calls--> `withTenant()`  [EXTRACTED]
  scripts/bench-board.ts → src/infra/prisma.ts
- `insertDoseLog()` --calls--> `withTenant()`  [EXTRACTED]
  tests/dose-inventory.test.ts → src/infra/prisma.ts
- `openCycle()` --calls--> `withTenant()`  [EXTRACTED]
  tests/phase2-board.test.ts → src/infra/prisma.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Append-only audit pattern shared by audit_log and patient_consents** — readme_audit_log, readme_patient_consents, readme_patients_module [EXTRACTED 1.00]
- **Coverage calculation producing derived status and prescription flag** — readme_coverage_domain, readme_derived_status, readme_prescription_flag [EXTRACTED 1.00]
- **Tenant Isolation: withTenant + RLS + restricted role** — readme_multitenancy, readme_rls, readme_role_maxcare_app [EXTRACTED 1.00]

## Communities (108 total, 10 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.12
Nodes (17): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+9 more)

### Community 1 - "prisma"
Cohesion: 0.09
Nodes (14): supertest, vitest, app, TenantContext, tenantModels, whereOperations, Context, Role (+6 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (194): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+186 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.06
Nodes (36): countryDialingPlans, defaultNoticeBody(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), DEFAULT_ROWS, branchLabelById(), branchScope() (+28 more)

### Community 4 - "cycle-transitions.test.ts"
Cohesion: 0.33
Nodes (11): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+3 more)

### Community 5 - "board/service.ts"
Cohesion: 0.09
Nodes (40): paginate(), baseWhere(), BoardCycle, boardData(), BoardFilters, BoardLane, BoardListFilters, BoardSettings (+32 more)

### Community 6 - "CI Pipeline"
Cohesion: 0.06
Nodes (31): APP_DB_PASSWORD, BETTER_AUTH_SECRET, BETTER_AUTH_URL, DATABASE_URL, DIRECT_URL, NODE_ENV, POSTGRES_DB, POSTGRES_PASSWORD (+23 more)

### Community 7 - "API Contract — Autenticación y Recuperación de Contraseña"
Cohesion: 0.22
Nodes (9): 2. Inicio de sesión, API Contract — Autenticación y Recuperación de Contraseña, Convenciones generales, Cuerpo, Flujo completo de recuperación, Pendientes de integración (producción), `POST /api/auth/sign-in/email`, Respuesta exitosa — `200 OK` (+1 more)

### Community 8 - "Backup Automation"
Cohesion: 0.08
Nodes (23): runs-on, steps, BACKUP_GPG_PUBLIC_KEY, BACKUP_GPG_RECIPIENT, NEON_DIRECT_URL, jobs, backup, name (+15 more)

### Community 9 - "auth.ts"
Cohesion: 0.20
Nodes (15): better-auth, isPlatformOwner(), assertCompanyAllowsLogin(), auth, recordSessionEvent(), sendMail(), requirePlatformOwner(), sessionIsPlatformOwner() (+7 more)

### Community 10 - "telegramProvider.ts"
Cohesion: 0.21
Nodes (9): MessagingError, ReplyButton, TelegramInboundEvent, call(), Fetch, telegramApi, buttonOf(), parseTelegramUpdate() (+1 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (39): assertNoDuplicates(), assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), DUPLICATE_MESSAGES, messagesQuery, PatientChange (+31 more)

### Community 12 - "Runtime Dependencies"
Cohesion: 0.09
Nodes (23): dependencies, @asteasolutions/zod-to-openapi@7.3.4, better-auth@^1.4.0, cors@^2.8.5, exceljs@^4.4.0, express@^5.1.0, express-rate-limit@^8.1.0, helmet@^8.1.0 (+15 more)

### Community 13 - "TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, declaration, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, module, moduleResolution, noImplicitOverride (+9 more)

### Community 14 - "Dev Tooling"
Cohesion: 0.10
Nodes (21): devDependencies, eslint@^9.22.0, prettier@^3.5.3, prisma@^6.19.0, supertest@^7.1.0, tsx@^4.19.3, @types/cors@^2.8.17, @types/multer@^1.4.13 (+13 more)

### Community 15 - "Build & DB Scripts"
Cohesion: 0.10
Nodes (20): scripts, build, db:deploy, db:generate, db:grant, db:migrate, db:role, db:seed (+12 more)

### Community 16 - "README: Audit & Coverage Docs"
Cohesion: 0.19
Nodes (14): Audit Log (append-only), Coverage Domain (src/domain/coverage.ts), CSV Patient Import, Dashboard Panel (Fase 1.3), Derived Treatment Status, Medications Module, Message Templates (wa.me links), Patient Consents (append-only) (+6 more)

### Community 17 - "imports/router.ts"
Cohesion: 0.08
Nodes (25): RFC-4180, CsvTable, parseCsv(), csvUpload(), Entity, Evaluated, guard(), importsRouter (+17 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.10
Nodes (25): requiredBranchScope(), optionalPaging, PageResult, PagingQuery, ConsolidatedBranchRow, dashboardRouter, medicationName(), OPEN_INCIDENT_STATUSES (+17 more)

### Community 21 - "sendNotice.ts"
Cohesion: 0.19
Nodes (12): ensureCallTask(), finishFailed(), MAX_SEND_ATTEMPTS, Prepared, recheck(), RecheckResult, SendOutcome, STALE_SENDING_MS (+4 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "custom-properties/service.ts"
Cohesion: 0.10
Nodes (26): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern (+18 more)

### Community 24 - "stock.ts"
Cohesion: 0.40
Nodes (4): stockLevels, stockMarkInput, stockMarkParams, stockMarkQuery

### Community 27 - "env.ts"
Cohesion: 0.20
Nodes (11): cookieHeader(), getOrCreateUser(), seedOrganization(), env, schema, logger, IngestResult, ingestWhatsappWebhook() (+3 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.11
Nodes (24): branchScope(), loadCycleCard(), cyclesRouter, OPEN, boardColumnParams, boardColumnsQuery, boardFilterFields, boardQuery (+16 more)

### Community 32 - "toDateOnly"
Cohesion: 0.22
Nodes (17): addDays(), CoverageInputError, toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay() (+9 more)

### Community 33 - "@prisma/client"
Cohesion: 0.05
Nodes (61): @prisma/client, accessibleBranchIds(), TenantScope, Tx, updateSetting(), adherenceRouter, Agg, EvaluableCycle (+53 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.09
Nodes (25): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+17 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.05
Nodes (50): optionalBranchScope(), canAccessBranch(), findAccessiblePatient(), PatientTenant, findCycle(), findLabelTemplate(), labelTemplatesRouter, anchorTime() (+42 more)

### Community 36 - "worker.ts"
Cohesion: 0.21
Nodes (11): cleanOutbox(), trackRun(), JobName, JobQueue, JOBS, SendNoticeData, boss, createQueue() (+3 more)

### Community 37 - "roles/router.ts"
Cohesion: 0.12
Nodes (16): invalidateRoleAccess(), assertCanGrant(), countMembers(), duplicateName(), invalidMenu(), masterLocked(), purgeRole(), rolesRouter (+8 more)

### Community 38 - "withTenant"
Cohesion: 0.17
Nodes (23): FakeProvider, withTenant(), planNotices(), processInbound(), sendNotice(), daysAgo(), insideWindow(), loginOwnerB() (+15 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.12
Nodes (23): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+15 more)

### Community 40 - "prisma.ts"
Cohesion: 0.12
Nodes (26): express, zod, PermissionSet, resolvePaging(), sliceIfPaged(), Express, Request, resolveTenant() (+18 more)

### Community 41 - "coverage.ts"
Cohesion: 0.13
Nodes (25): assertPositive(), calculateCoverageEndOn(), CoverageCycle, CoverageSettings, CoverageTreatment, daysBetween(), daysRemaining(), deriveCoverage() (+17 more)

### Community 42 - "record"
Cohesion: 0.29
Nodes (10): currentBalance(), isBelowThreshold(), doseReminders(), DoseRemindersSummary, inventoryAlerts(), InventoryAlertsSummary, finishSent(), systemActor() (+2 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.10
Nodes (29): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), findOrCreateSetting(), addDays(), day(), fireEvent() (+21 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "whatsappCloudProvider.ts"
Cohesion: 0.11
Nodes (13): InboundDeliveryStatus, InboundEvent, MessagingProvider, buttonKind(), normalize(), PERMANENT_CODES, statusMap, WaCredentials (+5 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.33
Nodes (10): decryptSecret(), encryptSecret(), keyFrom(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials() (+2 more)

### Community 48 - "verify-pin.ts"
Cohesion: 0.22
Nodes (14): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+6 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.08
Nodes (23): patientWhere(), catalogs, Cell, csvCell(), customOwner, cycleColumns, CycleRow, Def (+15 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.14
Nodes (13): multer@^2.5.0, description, @types/express@^5.0.1, @types/nodemailer@^8.0.2, name, prisma, seed, private (+5 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "screen-permissions.test.ts"
Cohesion: 0.27
Nodes (10): Grant, Action, isAction(), toPermissionSet(), derivePermissions(), fallbackActions(), hasViewableScreen(), screenActions (+2 more)

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.14
Nodes (12): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Fase 2 · Tablero Kanban, existencias e incidencias, `incidents`, `medication_stock_marks`, Migraciones, EXPLAIN (ANALYZE, BUFFERS): branch filter, EXPLAIN (ANALYZE, BUFFERS): no filters (+4 more)

### Community 55 - "webhooks/telegram.ts"
Cohesion: 0.39
Nodes (7): telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, telegramWebhookRouter, tell(), TEXT_LINKED()

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.14
Nodes (14): Conectar el bot, paso a paso, Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Limitaciones de Telegram, Probar con `FakeProvider` (sin enviar nada), Puerta de salida (+6 more)

### Community 57 - "app.ts"
Cohesion: 0.08
Nodes (21): BigInt, errorHandler(), forgotPasswordRouter, verifyPinRouter, boardRouter, branchesRouter, doseUnitsRouter, healthConditionsRouter (+13 more)

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (13): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), LedgerEntry, projectDosesByDay(), ProjectionRow, quantityOf() (+5 more)

### Community 59 - "incident.ts"
Cohesion: 0.20
Nodes (9): description, incidentCreate, incidentListQuery, incidentMoveInput, incidentParams, incidentPatch, incidentResolveInput, incidentStatuses (+1 more)

### Community 60 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 61 - "system-roles.ts"
Cohesion: 0.28
Nodes (10): main(), allGrants(), ensureMasterMembership(), ensureMasterRole(), findMemberRole(), FULL_ACCESS, isMasterRole(), loadCatalog() (+2 more)

### Community 62 - "treatment.ts"
Cohesion: 0.12
Nodes (13): derivedStatuses, treatmentStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput (+5 more)

### Community 63 - "evaluatePatients"
Cohesion: 0.29
Nodes (16): commitHandler(), customCell(), evaluateMedications(), evaluatePatients(), evaluateTreatments(), issuesToFields(), medicationKey(), normalizeChannel() (+8 more)

### Community 64 - "message-template.ts"
Cohesion: 0.25
Nodes (7): messageChannel, templateCreate, templateFields, templateListQuery, templateParams, templatePatch, templateTestSend

### Community 65 - "users/router.ts"
Cohesion: 0.19
Nodes (10): countMasterHolders(), resolveAssignableRole(), usersRouter, phone, recoveryPin, userCreate, userListQuery, username (+2 more)

### Community 66 - "ApiError"
Cohesion: 0.09
Nodes (40): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+32 more)

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "menu/router.ts"
Cohesion: 0.25
Nodes (7): menuCreate, menuFields, menuItemSchema, menuListQuery, menuParams, menuPatch, menuReorder

### Community 69 - "`POST /api/v1/auth/forgot-password`"
Cohesion: 0.33
Nodes (6): 3. Solicitar PIN de recuperación, Comportamiento interno, Cuerpo, Errores posibles, `POST /api/v1/auth/forgot-password`, Respuesta — `202 Accepted` (siempre, exista o no el usuario)

### Community 70 - "Endpoints"
Cohesion: 0.33
Nodes (6): Endpoints, Existencias, Filtros comunes, Incidencias, Movimiento y fecha, Tablero y tabla

### Community 71 - "`POST /api/v1/register`"
Cohesion: 0.40
Nodes (5): 1. Registro de usuario, Cuerpo, Errores posibles, `POST /api/v1/register`, Respuesta exitosa — `201 Created`

### Community 72 - "`POST /api/v1/auth/verify-pin`"
Cohesion: 0.40
Nodes (5): 4. Verificar PIN, Cuerpo, Errores posibles, `POST /api/v1/auth/verify-pin`, Respuesta exitosa — `200 OK`

### Community 73 - "`POST /api/v1/auth/reset-password`"
Cohesion: 0.40
Nodes (5): 5. Cambiar contraseña con token de recuperación, Cuerpo, Errores posibles, `POST /api/v1/auth/reset-password`, Respuesta exitosa — `200 OK`

### Community 74 - "TelegramProvider"
Cohesion: 0.21
Nodes (5): OutboundTemplateMessage, SendResult, TelegramOutbound, TelegramProvider, FakeTelegramProvider

### Community 75 - "maintenance.ts"
Cohesion: 0.33
Nodes (8): consumptionStartDate(), localDateString(), generateDoseOccurrences(), GenerateDoseOccurrencesSummary, OUTBOX_RETENTION_DAYS, PrescriptionSummary, reviewPrescriptions(), effectiveSettings()

### Community 76 - "companies/router.ts"
Cohesion: 0.11
Nodes (18): companyLinks(), normalizeDomain(), availablePin(), companiesRouter, companyActivitySelect, CompanyDetailExtra, CompanyRecord, companySelect (+10 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "menu-roles.test.ts"
Cohesion: 0.16
Nodes (16): seedMenu(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags, byOrder(), GrantInput, MenuRow (+8 more)

### Community 79 - "messaging/router.ts"
Cohesion: 0.25
Nodes (7): assignInput, findOutbox(), idParams, outboxInclude, outboxQuery, outboxScope(), Tenant

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.18
Nodes (7): TelegramBotProvider, fake, getTelegramSetup(), live, TelegramSetup, message, provider()

### Community 81 - "seed-test-roles.ts"
Cohesion: 0.27
Nodes (8): replaceMenu(), seedOrganization(), actions, ensureOrganizationMaster(), allActions, commonMenu, FixtureRole, fixtureRoles

### Community 82 - "prisma"
Cohesion: 0.13
Nodes (14): seedOrganization(), seedUser(), statuses, today, todayOnly, TOTAL, prisma, body (+6 more)

### Community 83 - "createTreatment"
Cohesion: 0.22
Nodes (10): subtractDays(), applyDoseScheduleVersion(), assertDateRange(), assertMedication(), assertResponsibleMember(), createTreatment(), dateOnly(), describeDoseSchedule() (+2 more)

### Community 84 - "delivery.ts"
Cohesion: 0.20
Nodes (9): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLogChannels, noticeLoggedInput, noticePreviewQuery (+1 more)

### Community 85 - "planNotices.ts"
Cohesion: 0.29
Nodes (9): applyAction(), callReason(), Cycle, emptySummary(), PlanOptions, planOrganization(), PlanSummary, Tx (+1 more)

### Community 86 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 87 - "saved-view.ts"
Cohesion: 0.33
Nodes (5): savedViewCreate, savedViewEntity, savedViewParams, savedViewPatch, savedViewQuery

### Community 88 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 89 - "pagingFields"
Cohesion: 0.11
Nodes (16): pagingFields, companyActivityCreate, companyActivityListQuery, companyActivityParams, companyActivityPatch, companyActivityTypes, conditionCreate, conditionFields (+8 more)

### Community 90 - "branch.ts"
Cohesion: 0.33
Nodes (4): branchAddressDetails, branchInput, branchListQuery, branchSchema

### Community 91 - "incidents/router.ts"
Cohesion: 0.22
Nodes (9): incidentBranchScope(), assertMember(), assertNotBackToNew(), assertRefs(), findIncident(), incidentInclude, orderBy, Tenant (+1 more)

### Community 93 - "settingFor"
Cohesion: 0.28
Nodes (9): isPrescriptionExpired(), assertNotRetroactive(), assertPrescriptionValid(), coverageCycle(), openCycleFor(), present(), presentOne(), replayDelivery() (+1 more)

### Community 96 - "role-access.ts"
Cohesion: 0.39
Nodes (7): cache, getRoleAccess(), RoleAccess, toDto(), assertCanAssignRole(), roleAllBranches(), rolePermissions()

### Community 97 - "medicalCenter.ts"
Cohesion: 0.22
Nodes (7): medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 98 - "eslint.config.js"
Cohesion: 0.29
Nodes (6): @eslint/js@^9.22.0, globals@^16.0.0, typescript-eslint@^8.26.0, @eslint/js, globals, typescript-eslint

### Community 99 - "dashboard-metrics.ts"
Cohesion: 0.36
Nodes (7): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx

### Community 100 - "company-link.ts"
Cohesion: 0.31
Nodes (7): allowedOrigins, companyIdFromLinkToken(), companyLinkToken(), KEY, signature(), registerRouter, registration

### Community 103 - "dotenv"
Cohesion: 0.29
Nodes (5): dotenv@^16.4.7, dotenv, admin, dbName, admin

### Community 104 - "deal.ts"
Cohesion: 0.20
Nodes (9): dealCreate, dealLineItemInput, dealListQuery, dealParams, dealPatch, dealPipelines, dealPriorities, dealStages (+1 more)

### Community 105 - "transfer.ts"
Cohesion: 0.33
Nodes (5): patientTransferListQuery, transferHeaders, transferInput, transferListQuery, transferParams

### Community 106 - "cancelledStage.ts"
Cohesion: 0.60
Nodes (4): assertNotCancelled(), isInCancelledStage(), stageNameFor(), Tx

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 863 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `sendNotice.ts`, `custom-properties/service.ts`, `env.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `tasks/router.ts`, `worker.ts`, `roles/router.ts`, `prisma.ts`, `record`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `webhooks/telegram.ts`, `processInbound.ts`, `system-roles.ts`, `evaluatePatients`, `users/router.ts`, `ApiError`, `maintenance.ts`, `companies/router.ts`, `doctors/router.ts`, `messaging/router.ts`, `seed-test-roles.ts`, `prisma`, `planNotices.ts`, `reports.test.ts`, `dose-inventory.test.ts`, `incidents/router.ts`, `doctors-medical-module.test.ts`, `role-access.ts`, `company-link.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12105263157894737 - nodes in this community are weakly interconnected._
- **Why does `FakeProvider` connect `withTenant` to `Fase 3: worker, avisos por WhatsApp y respuestas`, `TelegramProvider`, `whatsappCloudProvider.ts`, `index.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `prisma` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `prisma.ts` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `custom-properties/service.ts`, `stock.ts`, `env.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `tasks/router.ts`, `roles/router.ts`, `automation/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `incident.ts`, `treatment.ts`, `message-template.ts`, `users/router.ts`, `ApiError`, `menu/router.ts`, `companies/router.ts`, `doctors/router.ts`, `messaging/router.ts`, `prisma`, `delivery.ts`, `saved-view.ts`, `pagingFields`, `branch.ts`, `incidents/router.ts`, `me.ts`, `medicalCenter.ts`, `company-link.ts`, `external-purchase.ts`, `deal.ts`, `transfer.ts`, `pipelines.test.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.01020408163265306 - nodes in this community are weakly interconnected._