# Graph Report - Nueva carpeta  (2026-12-03)

## Corpus Check
- 331 files · ~195,310 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 2062 nodes · 5254 edges · 114 communities (105 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 60 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0f80898d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cycleTransitions.ts
- prisma.ts
- OpenAPI Schema Definitions
- treatments/router.ts
- pagingFields
- board/service.ts
- CI Pipeline
- API Contract — Autenticación y Recuperación de Contraseña
- Backup Automation
- record
- record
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
- app.ts
- Code Formatting Config
- treatment.ts
- message-template.ts
- Postgres Backup Script
- Postgres Restore Script
- refills.ts
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- messaging/router.ts
- engine.ts
- fileStorage.ts
- tasks/router.ts
- processInbound.ts
- permissions.ts
- withTenant
- sendNotice.ts
- dose-units/router.ts
- coverage.ts
- sendNotice.ts
- zod
- withTenant
- provider.ts
- bench-board.ts
- index.ts
- verify-pin.ts
- exports/router.ts
- phase13.test.ts
- package.json
- treatments-phase12.test.ts
- toDateOnly
- Fase 2 · Tablero Kanban, existencias e incidencias
- webhooks/telegram.ts
- Fase 3: worker, avisos por WhatsApp y respuestas
- stock.ts
- domain/inventory.ts
- prisma
- verify-pin.ts
- dose-inventory.test.ts
- roles/router.ts
- custom-properties/service.ts
- reports/export.ts
- system-roles.ts
- followUp.ts
- reports-refills-flow-transfers.test.ts
- automation/router.ts
- `POST /api/v1/auth/forgot-password`
- Telegram como segundo canal
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- zod
- companies/router.ts
- doctors/router.ts
- saved-view.ts
- pagingFields
- telegram-provider.test.ts
- TelegramBotProvider
- ref_node_crypto
- seed.ts
- delivery.ts
- cycle-transitions.test.ts
- reports.test.ts
- ApiError
- archiveCycles.ts
- medication.ts
- prisma.ts
- variables.ts
- me.ts
- users/router.ts
- cycleFollowUp.ts
- schemas/company.ts
- planNotices.ts
- medicalCenter.ts
- worker.ts
- seed-test.ts
- evaluatePatients
- @prisma/client
- ref_node_fs
- doctors-medical-module.test.ts
- dashboard-metrics.ts
- eslint.config.js
- pipelines/router.ts
- automationRules.ts
- branch.ts
- commitHandler
- whatsapp.ts
- company-link.ts
- csv.ts
- verify-numeric-id.ts

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 130 edges
2. `withTenant()` - 124 edges
3. `zod` - 81 edges
4. `@prisma/client` - 66 edges
5. `puede()` - 65 edges
6. `express` - 54 edges
7. `vitest` - 47 edges
8. `record()` - 43 edges
9. `resolveTenant()` - 42 edges
10. `prisma` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Probar con `FakeProvider` (sin enviar nada)` --references--> `FakeProvider`  [INFERRED]
  docs/phase3.md → src/infra/messaging/fakeProvider.ts
- `seedUser()` --calls--> `createPin()`  [EXTRACTED]
  prisma/seed.ts → src/infra/pin-crypto.ts
- `explain()` --calls--> `withTenant()`  [EXTRACTED]
  scripts/bench-board.ts → src/infra/prisma.ts
- `provider()` --calls--> `TelegramBotProvider`  [EXTRACTED]
  tests/telegram-provider.test.ts → src/infra/messaging/telegramProvider.ts
- `insertDoseLog()` --calls--> `withTenant()`  [EXTRACTED]
  tests/dose-inventory.test.ts → src/infra/prisma.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Append-only audit pattern shared by audit_log and patient_consents** — readme_audit_log, readme_patient_consents, readme_patients_module [EXTRACTED 1.00]
- **Coverage calculation producing derived status and prescription flag** — readme_coverage_domain, readme_derived_status, readme_prescription_flag [EXTRACTED 1.00]
- **Tenant Isolation: withTenant + RLS + restricted role** — readme_multitenancy, readme_rls, readme_role_maxcare_app [EXTRACTED 1.00]

## Communities (114 total, 9 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.12
Nodes (17): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+9 more)

### Community 1 - "prisma.ts"
Cohesion: 0.10
Nodes (12): supertest, vitest, app, Context, Role, Context, Role, enabled (+4 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (190): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+182 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.06
Nodes (34): DEFAULT_ROWS, branchLabelById(), branchScope(), changeDate(), changeText(), deliveryIdempotencyKey(), findTreatment(), medicationLabelById() (+26 more)

### Community 4 - "pagingFields"
Cohesion: 0.20
Nodes (9): dealCreate, dealLineItemInput, dealListQuery, dealParams, dealPatch, dealPipelines, dealPriorities, dealStages (+1 more)

### Community 5 - "board/service.ts"
Cohesion: 0.09
Nodes (38): baseWhere(), BoardCycle, boardData(), BoardFilters, BoardLane, BoardListFilters, BoardSettings, cardInclude (+30 more)

### Community 6 - "CI Pipeline"
Cohesion: 0.06
Nodes (31): APP_DB_PASSWORD, BETTER_AUTH_SECRET, BETTER_AUTH_URL, DATABASE_URL, DIRECT_URL, NODE_ENV, POSTGRES_DB, POSTGRES_PASSWORD (+23 more)

### Community 7 - "API Contract — Autenticación y Recuperación de Contraseña"
Cohesion: 0.22
Nodes (9): 2. Inicio de sesión, API Contract — Autenticación y Recuperación de Contraseña, Convenciones generales, Cuerpo, Flujo completo de recuperación, Pendientes de integración (producción), `POST /api/auth/sign-in/email`, Respuesta exitosa — `200 OK` (+1 more)

### Community 8 - "Backup Automation"
Cohesion: 0.08
Nodes (23): runs-on, steps, BACKUP_GPG_PUBLIC_KEY, BACKUP_GPG_RECIPIENT, NEON_DIRECT_URL, jobs, backup, name (+15 more)

### Community 9 - "record"
Cohesion: 0.14
Nodes (17): better-auth, allowedOrigins, env, schema, isPlatformOwner(), assertCompanyAllowsLogin(), auth, recordSessionEvent() (+9 more)

### Community 10 - "record"
Cohesion: 0.14
Nodes (26): subtractDays(), currentBalance(), closeExternalCore(), settleCycleTasks(), activeDoseSchedule(), applyDoseScheduleVersion(), applyPendingDoseSchedule(), assertDateRange() (+18 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (39): assertNoDuplicates(), assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), channelLabel(), DUPLICATE_MESSAGES, messagesQuery (+31 more)

### Community 12 - "Runtime Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, @asteasolutions/zod-to-openapi@7.3.4, better-auth@^1.4.0, cors@^2.8.5, exceljs@^4.4.0, express@^5.1.0, helmet@^8.1.0, nodemailer@^10.2.1 (+13 more)

### Community 13 - "TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, declaration, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, module, moduleResolution, noImplicitOverride (+9 more)

### Community 14 - "Dev Tooling"
Cohesion: 0.10
Nodes (21): devDependencies, eslint@^9.22.0, prettier@^3.5.3, supertest@^7.1.0, tsx@^4.19.3, @types/cors@^2.8.17, @types/express@^5.0.1, @types/node@^22.13.10 (+13 more)

### Community 15 - "Build & DB Scripts"
Cohesion: 0.10
Nodes (20): scripts, build, db:deploy, db:generate, db:grant, db:migrate, db:role, db:seed (+12 more)

### Community 16 - "README: Audit & Coverage Docs"
Cohesion: 0.19
Nodes (14): Audit Log (append-only), Coverage Domain (src/domain/coverage.ts), CSV Patient Import, Dashboard Panel (Fase 1.3), Derived Treatment Status, Medications Module, Message Templates (wa.me links), Patient Consents (append-only) (+6 more)

### Community 17 - "imports/router.ts"
Cohesion: 0.10
Nodes (20): csvUpload(), Entity, Evaluated, importsRouter, MedicationData, MedicationField, medicationSpec, PatientData (+12 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.12
Nodes (21): requiredBranchScope(), ConsolidatedBranchRow, dashboardRouter, extraBranchMetrics(), medicationName(), OpenCycle, openCyclesFor(), presentRow() (+13 more)

### Community 21 - "app.ts"
Cohesion: 0.07
Nodes (26): errorHandler(), forgotPasswordRouter, registerRouter, resetPasswordRouter, boardRouter, branchesRouter, customPropertiesRouter, cyclesRouter (+18 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "treatment.ts"
Cohesion: 0.12
Nodes (13): derivedStatuses, treatmentStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput (+5 more)

### Community 24 - "message-template.ts"
Cohesion: 0.25
Nodes (7): messageChannel, templateCreate, templateFields, templateListQuery, templateParams, templatePatch, templateTestSend

### Community 27 - "refills.ts"
Cohesion: 0.23
Nodes (11): addPackages(), FORECAST_HORIZON_DAYS, getRefillsData(), keyFor(), MedicationLite, medicationName(), packagesFor(), RefillsReport (+3 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.10
Nodes (26): CloseExternalCycle, findCycle(), moveTargets, noticeChannelLabel, OPEN, stageNameByState, boardColumnParams, boardFilterFields (+18 more)

### Community 32 - "messaging/router.ts"
Cohesion: 0.25
Nodes (7): assignInput, findOutbox(), idParams, outboxInclude, outboxQuery, outboxScope(), Tenant

### Community 33 - "engine.ts"
Cohesion: 0.23
Nodes (14): findOrCreateSetting(), addDays(), day(), fireEvent(), num(), OPEN_STATUSES, RunResult, runRule() (+6 more)

### Community 34 - "fileStorage.ts"
Cohesion: 0.12
Nodes (18): multer@^2.5.0, multer, authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir() (+10 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.12
Nodes (15): activeTaskStatuses, dueAtField, filterAliases, parseTaskFilter(), taskCommentCreate, taskCreate, taskCustomTypeCreate, taskFields (+7 more)

### Community 36 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 37 - "permissions.ts"
Cohesion: 0.28
Nodes (7): Action, actions, toPermissionSet(), allActions, commonMenu, FixtureRole, fixtureRoles

### Community 38 - "withTenant"
Cohesion: 0.18
Nodes (22): withTenant(), planNotices(), processInbound(), sendNotice(), daysAgo(), insideWindow(), loginOwnerB(), noticeScenario() (+14 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.12
Nodes (23): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+15 more)

### Community 40 - "dose-units/router.ts"
Cohesion: 0.17
Nodes (11): ExtraPermission, PermissionSet, Express, membershipCache, Request, DEFAULT_DOSE_UNITS, nameInUse(), doseUnitCreate (+3 more)

### Community 41 - "coverage.ts"
Cohesion: 0.13
Nodes (31): addDays(), calculateCoverageEndOn(), CoverageCycle, coverageEndFromDeliveries(), coverageReachesEndDate(), CoverageSettings, CoverageTreatment, daysBetween() (+23 more)

### Community 42 - "sendNotice.ts"
Cohesion: 0.13
Nodes (17): countryDialingPlans, defaultNoticeBody(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), ensureCallTask(), finishFailed(), MAX_SEND_ATTEMPTS (+9 more)

### Community 43 - "zod"
Cohesion: 0.20
Nodes (13): clock12(), pickupHours, pickupProblem(), usableSchedule(), WEEKDAY_KEYS, WeeklySchedule, daySchedule, hasOpenDay() (+5 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "provider.ts"
Cohesion: 0.14
Nodes (10): InboundDeliveryStatus, MessagingProvider, buttonKind(), normalize(), PERMANENT_CODES, statusMap, WaCredentials, WaWebhook (+2 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.44
Nodes (8): decryptSecret(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials(), telegramBotProvider(), whatsappProvider()

### Community 48 - "verify-pin.ts"
Cohesion: 0.10
Nodes (30): seedMenu(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags, byOrder(), Grant, GrantInput (+22 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.06
Nodes (38): patientWhere(), ACCENT_PAIRS, accentInsensitiveIds(), escapeLike(), foldText(), idIn(), likePattern(), lowerPairs (+30 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.14
Nodes (13): express-rate-limit@^8.1.0, description, prisma@^6.19.0, @types/multer@^1.4.13, name, prisma, seed, private (+5 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "toDateOnly"
Cohesion: 0.26
Nodes (13): assertPositive(), CoverageInputError, toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay(), GeneratedOccurrence (+5 more)

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.11
Nodes (16): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Endpoints, Existencias, Fase 2 · Tablero Kanban y existencias, Filtros comunes, `medication_stock_marks`, Migraciones (+8 more)

### Community 55 - "webhooks/telegram.ts"
Cohesion: 0.39
Nodes (7): telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, telegramWebhookRouter, tell(), TEXT_LINKED()

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.22
Nodes (9): Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Probar con `FakeProvider` (sin enviar nada), Puerta de salida, Resumen, Trabajos del worker (+1 more)

### Community 57 - "stock.ts"
Cohesion: 0.40
Nodes (4): stockLevels, stockMarkInput, stockMarkParams, stockMarkQuery

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (14): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), isBelowThreshold(), LedgerEntry, projectDosesByDay(), ProjectionRow (+6 more)

### Community 59 - "prisma"
Cohesion: 0.15
Nodes (21): data, p, consumptionStartDate(), localDateString(), logger, prisma, createDueCycles(), CreateDueCyclesSummary (+13 more)

### Community 60 - "verify-pin.ts"
Cohesion: 0.20
Nodes (15): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+7 more)

### Community 61 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 62 - "roles/router.ts"
Cohesion: 0.11
Nodes (18): extraPermissions, invalidateRoleAccess(), assertCanGrant(), countMembers(), duplicateName(), invalidMenu(), masterLocked(), purgeRole() (+10 more)

### Community 63 - "custom-properties/service.ts"
Cohesion: 0.15
Nodes (18): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern (+10 more)

### Community 64 - "reports/export.ts"
Cohesion: 0.06
Nodes (47): resolvePaging(), adherenceRouter, Agg, EvaluableCycle, toAggregateRows(), Tx, resolveScopedBranchIds(), buildRows() (+39 more)

### Community 65 - "system-roles.ts"
Cohesion: 0.16
Nodes (20): main(), allGrants(), withPlatformOwnerGrants(), cache, getRoleAccess(), RoleAccess, ensureMasterMembership(), meRouter (+12 more)

### Community 66 - "followUp.ts"
Cohesion: 0.22
Nodes (13): allowedNext(), settingsFor(), CycleRef, dateOnlyString(), deriveFollowUpState(), followUpPayload(), loadPickupHours(), recordIfChanged() (+5 more)

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "automation/router.ts"
Cohesion: 0.17
Nodes (12): Tx, updateSetting(), automationRouter, telegramAccountInput, whatsappAccountInput, automationSettingsPatch, automationSettingsQuery, enrollInput (+4 more)

### Community 69 - "`POST /api/v1/auth/forgot-password`"
Cohesion: 0.33
Nodes (6): 3. Solicitar PIN de recuperación, Comportamiento interno, Cuerpo, Errores posibles, `POST /api/v1/auth/forgot-password`, Respuesta — `202 Accepted` (siempre, exista o no el usuario)

### Community 70 - "Telegram como segundo canal"
Cohesion: 0.40
Nodes (5): Conectar el bot, paso a paso, Limitaciones de Telegram, Qué hace el bot con lo que escribe el paciente, Seguridad, Telegram como segundo canal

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
Cohesion: 0.17
Nodes (11): InboundEvent, OutboundTemplateMessage, SendResult, ReplyButton, TelegramInboundEvent, TelegramOutbound, FakeProvider, FakeTelegramProvider (+3 more)

### Community 75 - "zod"
Cohesion: 0.14
Nodes (20): express, zod, resolveTenant(), validateBody(), validateParams(), validateQuery(), idMatchWhere(), record() (+12 more)

### Community 76 - "companies/router.ts"
Cohesion: 0.13
Nodes (13): availablePin(), companiesRouter, companyActivitySelect, CompanyDetailExtra, CompanyRecord, companySelect, dealSelect, requirePlatformOwner() (+5 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "saved-view.ts"
Cohesion: 0.33
Nodes (5): savedViewCreate, savedViewEntity, savedViewParams, savedViewPatch, savedViewQuery

### Community 79 - "pagingFields"
Cohesion: 0.11
Nodes (16): pagingFields, conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch, specialtyCreate, specialtyFields (+8 more)

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.16
Nodes (11): MessagingError, call(), Fetch, telegramApi, fake, getTelegramSetup(), live, TelegramSetup (+3 more)

### Community 82 - "ref_node_crypto"
Cohesion: 0.16
Nodes (7): statuses, today, todayOnly, TOTAL, encryptSecret(), keyFrom(), message

### Community 83 - "seed.ts"
Cohesion: 0.22
Nodes (11): seedOrganization(), seedPipeline(), seedUser(), applyCompanyDefaults(), companyDomain(), initializeOrganization(), OrganizationDetails, REFILL_PIPELINE_DESCRIPTION (+3 more)

### Community 84 - "delivery.ts"
Cohesion: 0.20
Nodes (9): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLogChannels, noticeLoggedInput, noticePreviewQuery (+1 more)

### Community 85 - "cycle-transitions.test.ts"
Cohesion: 0.33
Nodes (11): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+3 more)

### Community 86 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 87 - "ApiError"
Cohesion: 0.11
Nodes (34): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+26 more)

### Community 88 - "archiveCycles.ts"
Cohesion: 0.24
Nodes (11): archiveBatch(), archiveCycles(), ArchiveCyclesSummary, ARCHIVED_STAGE_NAMES, archivedStageWhere(), CHILD_TABLES, columnCache, copyToHistory() (+3 more)

### Community 89 - "medication.ts"
Cohesion: 0.12
Nodes (12): fields, medicationAttachmentParams, medicationCreate, medicationListQuery, MedicationOption, medicationParams, medicationPatch, OptionFields (+4 more)

### Community 90 - "prisma.ts"
Cohesion: 0.14
Nodes (10): typeNeedsOptions(), TenantContext, tenantModels, whereOperations, base, create, listQuery, options (+2 more)

### Community 91 - "variables.ts"
Cohesion: 0.12
Nodes (21): PatientTenant, anchorTime(), formatAddress(), formatDate(), frequencyColumns(), isEvenlySpacedDaily(), LabelValues, resolveLabelValues() (+13 more)

### Community 93 - "users/router.ts"
Cohesion: 0.17
Nodes (11): invalidateTenantAccess(), countMasterHolders(), resolveAssignableRole(), usersRouter, phone, recoveryPin, userCreate, userListQuery (+3 more)

### Community 94 - "cycleFollowUp.ts"
Cohesion: 0.21
Nodes (10): canFollowUp(), followUpChannels, FollowUpField, FollowUpState, followUpStates, FollowUpValues, isClosingState(), missingFields() (+2 more)

### Community 95 - "schemas/company.ts"
Cohesion: 0.18
Nodes (11): companyLinks(), normalizeDomain(), present(), companyCreate, companyDomain, companyListQuery, companyLogo, companyParams (+3 more)

### Community 96 - "planNotices.ts"
Cohesion: 0.29
Nodes (9): applyAction(), callReason(), Cycle, emptySummary(), PlanOptions, planOrganization(), PlanSummary, Tx (+1 more)

### Community 97 - "medicalCenter.ts"
Cohesion: 0.22
Nodes (7): medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 98 - "worker.ts"
Cohesion: 0.29
Nodes (7): JobName, JobQueue, JOBS, SendNoticeData, boss, provider, queue

### Community 99 - "seed-test.ts"
Cohesion: 0.19
Nodes (11): dotenv@^16.4.7, cookieHeader(), getOrCreateUser(), seedOrganization(), dotenv, admin, dbName, admin (+3 more)

### Community 100 - "evaluatePatients"
Cohesion: 0.47
Nodes (10): customCell(), evaluatePatients(), evaluateTreatments(), issuesToFields(), normalizeChannel(), normalizeDate(), normalizeKey(), parseBoolean() (+2 more)

### Community 101 - "@prisma/client"
Cohesion: 0.10
Nodes (25): @prisma/client, accessibleBranchIds(), optionalBranchScope(), TenantScope, PageResult, paginate(), PagingQuery, sliceIfPaged() (+17 more)

### Community 104 - "dashboard-metrics.ts"
Cohesion: 0.36
Nodes (7): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx

### Community 105 - "eslint.config.js"
Cohesion: 0.29
Nodes (6): @eslint/js@^9.22.0, globals@^16.0.0, typescript-eslint@^8.26.0, @eslint/js, globals, typescript-eslint

### Community 106 - "pipelines/router.ts"
Cohesion: 0.19
Nodes (14): branchScope(), loadCycleCard(), moveCycleTx(), assertNotCancelled(), isInCancelledStage(), stageNameFor(), Tx, defaultStageOf() (+6 more)

### Community 107 - "automationRules.ts"
Cohesion: 0.33
Nodes (4): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor()

### Community 108 - "branch.ts"
Cohesion: 0.29
Nodes (5): optionalPaging, branchAddressDetails, branchInput, branchListQuery, branchSchema

### Community 109 - "commitHandler"
Cohesion: 0.43
Nodes (7): commitHandler(), evaluateMedications(), guard(), medicationKey(), previewHandler(), readCsv(), readMapping()

### Community 110 - "whatsapp.ts"
Cohesion: 0.40
Nodes (5): IngestResult, ingestWhatsappWebhook(), organizationFor(), rank, whatsappWebhookRouter

### Community 111 - "company-link.ts"
Cohesion: 0.60
Nodes (4): companyIdFromLinkToken(), companyLinkToken(), KEY, signature()

### Community 112 - "csv.ts"
Cohesion: 0.50
Nodes (3): RFC-4180, CsvTable, parseCsv()

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 894 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `record`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `engine.ts`, `processInbound.ts`, `dose-units/router.ts`, `sendNotice.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `webhooks/telegram.ts`, `prisma`, `dose-inventory.test.ts`, `roles/router.ts`, `reports/export.ts`, `system-roles.ts`, `automation/router.ts`, `zod`, `companies/router.ts`, `doctors/router.ts`, `ref_node_crypto`, `seed.ts`, `reports.test.ts`, `ApiError`, `archiveCycles.ts`, `prisma.ts`, `users/router.ts`, `planNotices.ts`, `seed-test.ts`, `@prisma/client`, `doctors-medical-module.test.ts`, `pipelines/router.ts`, `commitHandler`, `whatsapp.ts`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12105263157894737 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `pagingFields`, `board/service.ts`, `record`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `treatment.ts`, `message-template.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `tasks/router.ts`, `dose-units/router.ts`, `zod`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `stock.ts`, `verify-pin.ts`, `roles/router.ts`, `reports/export.ts`, `system-roles.ts`, `automation/router.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-view.ts`, `pagingFields`, `delivery.ts`, `ApiError`, `medication.ts`, `prisma.ts`, `variables.ts`, `me.ts`, `users/router.ts`, `schemas/company.ts`, `medicalCenter.ts`, `@prisma/client`, `branch.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `prisma.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09672830725462304 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `refills.ts`, `test-db.ts`, `cycles/router.ts`, `messaging/router.ts`, `engine.ts`, `tasks/router.ts`, `processInbound.ts`, `sendNotice.ts`, `sendNotice.ts`, `withTenant`, `exports/router.ts`, `phase13.test.ts`, `package.json`, `prisma`, `roles/router.ts`, `custom-properties/service.ts`, `reports/export.ts`, `system-roles.ts`, `followUp.ts`, `automation/router.ts`, `zod`, `companies/router.ts`, `doctors/router.ts`, `ref_node_crypto`, `seed.ts`, `ApiError`, `archiveCycles.ts`, `prisma.ts`, `variables.ts`, `users/router.ts`, `planNotices.ts`, `seed-test.ts`, `dashboard-metrics.ts`, `pipelines/router.ts`, `verify-numeric-id.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.010416666666666666 - nodes in this community are weakly interconnected._