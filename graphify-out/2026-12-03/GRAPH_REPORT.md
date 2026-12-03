# Graph Report - Nueva carpeta  (2026-12-03)

## Corpus Check
- 329 files · ~193,797 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 2053 nodes · 5233 edges · 103 communities (92 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 60 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dad3e69d`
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
- automation/router.ts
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
- message-templates/router.ts
- Postgres Backup Script
- Postgres Restore Script
- refills.ts
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- messaging/router.ts
- reports/export.ts
- medications/router.ts
- tasks/router.ts
- processInbound.ts
- permissions.ts
- withTenant
- sendNotice.ts
- dose-units/router.ts
- coverage.ts
- sendNotice.ts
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
- fileStorage.ts
- Fase 2 · Tablero Kanban, existencias e incidencias
- webhooks/telegram.ts
- Fase 3: worker, avisos por WhatsApp y respuestas
- stock.ts
- domain/inventory.ts
- search.ts
- custom-properties/service.ts
- dose-inventory.test.ts
- adherence.ts
- treatments-flow.ts
- no-response.ts
- tenant.ts
- dose.ts
- reports-refills-flow-transfers.test.ts
- menu/router.ts
- `POST /api/v1/auth/forgot-password`
- Telegram como segundo canal
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- evaluatePatients
- companies/router.ts
- doctors/router.ts
- saved-views/router.ts
- medical-specialties/router.ts
- telegram-provider.test.ts
- TelegramBotProvider
- ref_node_crypto
- custom-properties/router.ts
- delivery.ts
- dashboard-metrics.ts
- reports.test.ts
- ApiError
- env.ts
- health-conditions/router.ts
- reports/router.ts
- automationRules.ts
- me.ts
- patient-access.ts
- import.ts
- prisma@^6.19.0
- @types/multer@^1.4.13
- medicalCenter.ts
- @types/node@^22.13.10
- ref_node_fs
- verify-numeric-id.ts
- pagingFields
- pipelines/router.ts

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 129 edges
2. `withTenant()` - 123 edges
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
- `explain()` --calls--> `withTenant()`  [EXTRACTED]
  scripts/bench-board.ts → src/infra/prisma.ts
- `provider()` --calls--> `TelegramBotProvider`  [EXTRACTED]
  tests/telegram-provider.test.ts → src/infra/messaging/telegramProvider.ts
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

## Communities (103 total, 11 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.11
Nodes (27): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+19 more)

### Community 1 - "prisma.ts"
Cohesion: 0.06
Nodes (19): supertest, vitest, app, TenantContext, tenantModels, whereOperations, trackRun(), Context (+11 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (188): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+180 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.08
Nodes (47): subtractDays(), consumptionStartDate(), localDateString(), closeExternalCore(), settleCycleTasks(), activeDoseSchedule(), applyDoseScheduleVersion(), applyPendingDoseSchedule() (+39 more)

### Community 4 - "pagingFields"
Cohesion: 0.08
Nodes (23): DEFAULT_ROWS, PageResult, pagingFields, PagingQuery, companyActivityCreate, companyActivityListQuery, companyActivityParams, companyActivityPatch (+15 more)

### Community 5 - "board/service.ts"
Cohesion: 0.06
Nodes (58): @prisma/client, admin, dbName, admin, boardColumns, accessibleBranchIds(), requiredBranchScope(), TenantScope (+50 more)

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
Cohesion: 0.13
Nodes (22): better-auth, allowedOrigins, isPlatformOwner(), assertCompanyAllowsLogin(), auth, recordSessionEvent(), sendMail(), requirePlatformOwner() (+14 more)

### Community 10 - "automation/router.ts"
Cohesion: 0.16
Nodes (13): Tx, updateSetting(), automationRouter, requirePermission(), telegramAccountInput, whatsappAccountInput, automationSettingsPatch, automationSettingsQuery (+5 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (41): assertNoDuplicates(), assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), channelLabel(), DUPLICATE_MESSAGES, messagesQuery (+33 more)

### Community 12 - "Runtime Dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @asteasolutions/zod-to-openapi@7.3.4, better-auth@^1.4.0, cors@^2.8.5, dotenv@^16.4.7, exceljs@^4.4.0, express@^5.1.0, express-rate-limit@^8.1.0 (+16 more)

### Community 13 - "TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, declaration, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, module, moduleResolution, noImplicitOverride (+9 more)

### Community 14 - "Dev Tooling"
Cohesion: 0.11
Nodes (19): devDependencies, @eslint/js@^9.22.0, globals@^16.0.0, supertest@^7.1.0, tsx@^4.19.3, @types/cors@^2.8.17, @types/express@^5.0.1, @types/supertest@^6.0.2 (+11 more)

### Community 15 - "Build & DB Scripts"
Cohesion: 0.10
Nodes (20): scripts, build, db:deploy, db:generate, db:grant, db:migrate, db:role, db:seed (+12 more)

### Community 16 - "README: Audit & Coverage Docs"
Cohesion: 0.19
Nodes (14): Audit Log (append-only), Coverage Domain (src/domain/coverage.ts), CSV Patient Import, Dashboard Panel (Fase 1.3), Derived Treatment Status, Medications Module, Message Templates (wa.me links), Patient Consents (append-only) (+6 more)

### Community 17 - "imports/router.ts"
Cohesion: 0.10
Nodes (26): RFC-4180, CsvTable, parseCsv(), commitHandler(), csvUpload(), Entity, Evaluated, guard() (+18 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.11
Nodes (21): ConsolidatedBranchRow, dashboardRouter, medicationName(), OpenCycle, openCyclesFor(), presentRow(), presentRows(), requirePermission() (+13 more)

### Community 21 - "app.ts"
Cohesion: 0.10
Nodes (28): express, zod, errorHandler(), sliceIfPaged(), validateBody(), validateParams(), validateQuery(), body (+20 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "treatment.ts"
Cohesion: 0.09
Nodes (17): treatmentStatuses, optionalPaging, branchAddressDetails, branchInput, branchListQuery, branchSchema, coverageAdjustInput, endNotBeforeStartIssue (+9 more)

### Community 24 - "message-templates/router.ts"
Cohesion: 0.27
Nodes (8): templatesRouter, messageChannel, templateCreate, templateFields, templateListQuery, templateParams, templatePatch, templateTestSend

### Community 27 - "refills.ts"
Cohesion: 0.21
Nodes (12): addPackages(), FORECAST_HORIZON_DAYS, getRefillsData(), keyFor(), MedicationLite, medicationName(), packagesFor(), RefillsReport (+4 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.06
Nodes (51): allowedNext(), canFollowUp(), followUpChannels, FollowUpField, FollowUpState, followUpStates, FollowUpValues, isClosingState() (+43 more)

### Community 32 - "messaging/router.ts"
Cohesion: 0.18
Nodes (10): assignInput, findOutbox(), idParams, inboundRouter, outboxInclude, outboxQuery, outboxRouter, outboxScope() (+2 more)

### Community 33 - "reports/export.ts"
Cohesion: 0.14
Nodes (16): buildAdherenceRows(), buildRows(), Column, csvEscape(), exportParams, exportQuery, exportRateLimit, MAX_EXPORT_ROWS (+8 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.12
Nodes (17): attachmentSelect, medicationsRouter, ongoingTreatmentWhere, requirePermission(), fields, medicationAttachmentParams, medicationCreate, medicationListQuery (+9 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.05
Nodes (47): optionalBranchScope(), PatientTenant, findLabelTemplate(), labelTemplatesRouter, requirePermission(), anchorTime(), formatAddress(), formatDate() (+39 more)

### Community 36 - "processInbound.ts"
Cohesion: 0.14
Nodes (18): countryDialingPlans, defaultNoticeBody(), normalizePhone(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), findPatient(), findTelegramPatient() (+10 more)

### Community 37 - "permissions.ts"
Cohesion: 0.16
Nodes (16): cookieHeader(), getOrCreateUser(), seedOrganization(), dotenv, replaceMenu(), seedOrganization(), Action, actions (+8 more)

### Community 38 - "withTenant"
Cohesion: 0.16
Nodes (21): OutboundTemplateMessage, FakeProvider, planNotices(), processInbound(), daysAgo(), insideWindow(), loginOwnerB(), noticeScenario() (+13 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.10
Nodes (34): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+26 more)

### Community 40 - "dose-units/router.ts"
Cohesion: 0.24
Nodes (8): DEFAULT_DOSE_UNITS, doseUnitsRouter, nameInUse(), requirePermission(), doseUnitCreate, doseUnitFields, doseUnitParams, doseUnitPatch

### Community 41 - "coverage.ts"
Cohesion: 0.11
Nodes (40): addDays(), assertPositive(), calculateCoverageEndOn(), CoverageCycle, coverageEndFromDeliveries(), CoverageInputError, coverageReachesEndDate(), CoverageSettings (+32 more)

### Community 42 - "sendNotice.ts"
Cohesion: 0.09
Nodes (36): data, p, withTenant(), archiveCycles(), createDueCycles(), CreateDueCyclesSummary, generateDoseOccurrences(), GenerateDoseOccurrencesSummary (+28 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.28
Nodes (12): findOrCreateSetting(), addDays(), day(), fireEvent(), num(), OPEN_STATUSES, RunResult, runRule() (+4 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "whatsappCloudProvider.ts"
Cohesion: 0.22
Nodes (8): InboundDeliveryStatus, InboundEvent, buttonKind(), normalize(), PERMANENT_CODES, statusMap, WaCredentials, WaWebhook

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.19
Nodes (11): MessagingProvider, decryptSecret(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials(), telegramBotProvider() (+3 more)

### Community 48 - "verify-pin.ts"
Cohesion: 0.06
Nodes (52): seedMenu(), seedOrganization(), seedUser(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags, byOrder() (+44 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.10
Nodes (19): catalogs, Cell, csvCell(), customOwner, cycleColumns, CycleRow, Def, exportsRouter (+11 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (15): pino@^9.6.0, description, eslint@^9.22.0, prettier@^3.5.3, @types/nodemailer@^8.0.2, name, prisma, seed (+7 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "fileStorage.ts"
Cohesion: 0.13
Nodes (16): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+8 more)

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
Cohesion: 0.17
Nodes (15): DecimalLike, actualRatePerDay(), currentBalance(), daysRemainingReal(), daysUntilExhausted(), isBelowThreshold(), LedgerEntry, projectDosesByDay() (+7 more)

### Community 59 - "search.ts"
Cohesion: 0.16
Nodes (15): ACCENT_PAIRS, escapeLike(), foldText(), idIn(), idMatchWhere(), likePattern(), lowerPairs, NUMERIC_TABLES (+7 more)

### Community 60 - "custom-properties/service.ts"
Cohesion: 0.21
Nodes (15): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, PropertyEntity, PropertyType, propertyTypes (+7 more)

### Community 61 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 62 - "adherence.ts"
Cohesion: 0.14
Nodes (11): daysBetween(), extraBranchMetrics(), Agg, delayDaysFor(), EvaluableCycle, requirePermission(), toAggregateRows(), Tx (+3 more)

### Community 63 - "treatments-flow.ts"
Cohesion: 0.14
Nodes (14): ActivityRow, CATEGORY_ACTIVITY_TYPE, requirePermission(), treatmentFlowCategories, TreatmentsFlowReport, Tx, dateOnly, MAX_RANGE_DAYS (+6 more)

### Community 64 - "no-response.ts"
Cohesion: 0.19
Nodes (9): resolvePaging(), resolveScopedBranchIds(), FailedNotice, noResponseRouter, requirePermission(), Tx, OverdueCycle, requirePermission() (+1 more)

### Community 65 - "tenant.ts"
Cohesion: 0.11
Nodes (29): main(), allGrants(), Grant, PermissionSet, prisma, cache, getRoleAccess(), RoleAccess (+21 more)

### Community 66 - "dose.ts"
Cohesion: 0.14
Nodes (11): doseCorrectInput, doseFrequencyType, doseLogParams, doseRescheduleInput, doseScheduleCreateInput, doseScheduleParams, doseSkipInput, doseTakeInput (+3 more)

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "menu/router.ts"
Cohesion: 0.25
Nodes (7): menuCreate, menuFields, menuItemSchema, menuListQuery, menuParams, menuPatch, menuReorder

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
Cohesion: 0.19
Nodes (9): SendResult, ReplyButton, TelegramInboundEvent, TelegramOutbound, TelegramProvider, FakeTelegramProvider, buttonOf(), parseTelegramUpdate() (+1 more)

### Community 75 - "evaluatePatients"
Cohesion: 0.38
Nodes (12): customCell(), evaluateMedications(), evaluatePatients(), evaluateTreatments(), issuesToFields(), medicationKey(), normalizeChannel(), normalizeDate() (+4 more)

### Community 76 - "companies/router.ts"
Cohesion: 0.06
Nodes (36): companyLinks(), normalizeDomain(), clock12(), pickupHours, pickupProblem(), usableSchedule(), WEEKDAY_KEYS, WeeklySchedule (+28 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.16
Nodes (13): doctorsRouter, findDoctorOrThrow(), requirePermission(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams (+5 more)

### Community 78 - "saved-views/router.ts"
Cohesion: 0.27
Nodes (10): family(), handleUniqueName(), requireRead(), requireWrite(), savedViewsRouter, savedViewCreate, savedViewEntity, savedViewParams (+2 more)

### Community 79 - "medical-specialties/router.ts"
Cohesion: 0.25
Nodes (7): medicalSpecialtiesRouter, requirePermission(), specialtyCreate, specialtyFields, specialtyListQuery, specialtyParams, specialtyPatch

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.16
Nodes (11): MessagingError, call(), Fetch, telegramApi, fake, getTelegramSetup(), live, TelegramSetup (+3 more)

### Community 82 - "ref_node_crypto"
Cohesion: 0.16
Nodes (7): statuses, today, todayOnly, TOTAL, encryptSecret(), keyFrom(), message

### Community 83 - "custom-properties/router.ts"
Cohesion: 0.17
Nodes (11): propertyEntities, propertyKeyPattern, typeNeedsOptions(), base, create, customPropertiesRouter, listQuery, options (+3 more)

### Community 84 - "delivery.ts"
Cohesion: 0.20
Nodes (9): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLogChannels, noticeLoggedInput, noticePreviewQuery (+1 more)

### Community 85 - "dashboard-metrics.ts"
Cohesion: 0.36
Nodes (7): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx

### Community 86 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 87 - "ApiError"
Cohesion: 0.12
Nodes (22): puede(), ApiError, invalidateRoleAccess(), requirePermission(), requirePermission(), requirePermission(), requirePermission(), requirePermission() (+14 more)

### Community 88 - "env.ts"
Cohesion: 0.11
Nodes (19): env, schema, BigInt, logger, archiveBatch(), ArchiveCyclesSummary, ARCHIVED_STAGE_NAMES, archivedStageWhere() (+11 more)

### Community 89 - "health-conditions/router.ts"
Cohesion: 0.25
Nodes (7): healthConditionsRouter, requirePermission(), conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch

### Community 90 - "reports/router.ts"
Cohesion: 0.25
Nodes (7): adherenceRouter, reportsExportRouter, overdueRouter, refillsRouter, reportsRouter, reportsTransfersRouter, treatmentsFlowRouter

### Community 91 - "automationRules.ts"
Cohesion: 0.33
Nodes (4): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor()

### Community 93 - "patient-access.ts"
Cohesion: 0.38
Nodes (6): canAccessBranch(), findAccessiblePatient(), patientWhere(), findCycle(), resolveLinks(), assertBranch()

### Community 94 - "import.ts"
Cohesion: 0.50
Nodes (3): columnMapping, importPreviewQuery, importRequest

### Community 97 - "medicalCenter.ts"
Cohesion: 0.21
Nodes (8): medicalCentersRouter, medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 104 - "pagingFields"
Cohesion: 0.25
Nodes (7): phone, recoveryPin, userCreate, userListQuery, username, userParams, userPatch

### Community 106 - "pipelines/router.ts"
Cohesion: 0.32
Nodes (7): resolveTenant(), columnOf(), defaults, load(), pipelinesRouter, stageCounts(), Tx

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 893 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `sendNotice.ts` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `record`, `automation/router.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `app.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `processInbound.ts`, `permissions.ts`, `withTenant`, `sendNotice.ts`, `dose-units/router.ts`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `verify-pin.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `webhooks/telegram.ts`, `dose-inventory.test.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `ref_node_crypto`, `custom-properties/router.ts`, `reports.test.ts`, `ApiError`, `env.ts`, `health-conditions/router.ts`, `medicalCenter.ts`, `pipelines/router.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10984848484848485 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `app.ts` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `pagingFields`, `board/service.ts`, `record`, `automation/router.ts`, `Patient Management API`, `Runtime Dependencies`, `dashboard/router.ts`, `treatment.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `dose-units/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `stock.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `dose.ts`, `menu/router.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `custom-properties/router.ts`, `delivery.ts`, `ApiError`, `env.ts`, `health-conditions/router.ts`, `me.ts`, `import.ts`, `medicalCenter.ts`, `pagingFields`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `prisma.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06187202538339503 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `board/service.ts` to `prisma.ts`, `treatments/router.ts`, `record`, `automation/router.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `app.ts`, `message-templates/router.ts`, `refills.ts`, `test-db.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `processInbound.ts`, `sendNotice.ts`, `sendNotice.ts`, `automation/router.ts`, `withTenant`, `verify-pin.ts`, `exports/router.ts`, `phase13.test.ts`, `package.json`, `search.ts`, `custom-properties/service.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `ref_node_crypto`, `custom-properties/router.ts`, `dashboard-metrics.ts`, `ApiError`, `env.ts`, `health-conditions/router.ts`, `patient-access.ts`, `medicalCenter.ts`, `verify-numeric-id.ts`, `pipelines/router.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.010526315789473684 - nodes in this community are weakly interconnected._