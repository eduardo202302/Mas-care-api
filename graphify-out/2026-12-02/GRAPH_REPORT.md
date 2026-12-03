# Graph Report - Nueva carpeta  (2026-12-02)

## Corpus Check
- 326 files · ~193,658 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 2053 nodes · 5234 edges · 99 communities (88 shown, 11 thin omitted)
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
- cycleFollowUp.ts
- board/service.ts
- CI Pipeline
- API Contract — Autenticación y Recuperación de Contraseña
- Backup Automation
- auth.ts
- followUp.ts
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
- server.ts
- Code Formatting Config
- localDateString
- message-templates/router.ts
- Postgres Backup Script
- Postgres Restore Script
- refills.ts
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- toDateOnly
- @prisma/client
- medications/router.ts
- tasks/router.ts
- reports/export.ts
- roles/router.ts
- withTenant
- sendNotice.ts
- app.ts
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
- search.ts
- Fase 2 · Tablero Kanban, existencias e incidencias
- webhooks/telegram.ts
- Fase 3: worker, avisos por WhatsApp y respuestas
- stock.ts
- domain/inventory.ts
- medical-specialties/router.ts
- processInbound.ts
- dose-inventory.test.ts
- treatment.ts
- schemas/settings.ts
- whatsapp.ts
- prisma.ts
- pickupHours.ts
- reports-refills-flow-transfers.test.ts
- menu/router.ts
- `POST /api/v1/auth/forgot-password`
- Telegram como segundo canal
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- import.ts
- companies/router.ts
- doctors/router.ts
- menu-roles.test.ts
- telegramProvider.ts
- telegram-provider.test.ts
- ref_node_crypto
- custom-properties/router.ts
- delivery.ts
- reports.test.ts
- ApiError
- archiveCycles.ts
- zod
- saved-views/router.ts
- patientWhere
- me.ts
- medicalCenter.ts
- ref_node_fs
- @prisma/client
- pagingFields
- pipelines/router.ts
- prisma@^6.19.0
- @types/multer@^1.4.13
- @types/node@^22.13.10

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 129 edges
2. `withTenant()` - 125 edges
3. `zod` - 81 edges
4. `@prisma/client` - 65 edges
5. `puede()` - 65 edges
6. `express` - 54 edges
7. `vitest` - 47 edges
8. `record()` - 43 edges
9. `resolveTenant()` - 42 edges
10. `prisma` - 36 edges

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

## Communities (99 total, 11 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.11
Nodes (28): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+20 more)

### Community 1 - "prisma.ts"
Cohesion: 0.07
Nodes (14): supertest, vitest, app, Context, Role, defs, Context, Role (+6 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (188): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+180 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.06
Nodes (41): countryDialingPlans, defaultNoticeBody(), NoticeVariables, waMeUrl(), DEFAULT_ROWS, branchLabelById(), branchScope(), changeDate() (+33 more)

### Community 4 - "cycleFollowUp.ts"
Cohesion: 0.21
Nodes (10): canFollowUp(), followUpChannels, FollowUpField, FollowUpState, followUpStates, FollowUpValues, isClosingState(), missingFields() (+2 more)

### Community 5 - "board/service.ts"
Cohesion: 0.09
Nodes (42): paginate(), accentInsensitiveIds(), baseWhere(), BoardCycle, boardData(), BoardFilters, BoardLane, BoardListFilters (+34 more)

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
Cohesion: 0.12
Nodes (24): cookieHeader(), getOrCreateUser(), seedOrganization(), better-auth, replaceMenu(), seedOrganization(), allowedOrigins, env (+16 more)

### Community 10 - "followUp.ts"
Cohesion: 0.15
Nodes (20): allowedNext(), branchScope(), loadCycleCard(), settingsFor(), CycleRef, dateOnlyString(), deriveFollowUpState(), followUpPayload() (+12 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (39): assertNoDuplicates(), assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), DUPLICATE_MESSAGES, messagesQuery, PatientChange (+31 more)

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
Nodes (37): RFC-4180, CsvTable, parseCsv(), commitHandler(), csvUpload(), customCell(), Entity, Evaluated (+29 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.10
Nodes (28): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx, requiredBranchScope() (+20 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "localDateString"
Cohesion: 0.18
Nodes (20): subtractDays(), consumptionStartDate(), localDateString(), activeDoseSchedule(), applyDoseScheduleVersion(), applyPendingDoseSchedule(), assertDateRange(), assertNotRetroactive() (+12 more)

### Community 24 - "message-templates/router.ts"
Cohesion: 0.15
Nodes (15): accessibleBranchIds(), optionalBranchScope(), TenantScope, branchScope(), findLabelTemplate(), findTemplate(), templatesRouter, findTask() (+7 more)

### Community 27 - "refills.ts"
Cohesion: 0.23
Nodes (11): addPackages(), FORECAST_HORIZON_DAYS, getRefillsData(), keyFor(), MedicationLite, medicationName(), packagesFor(), RefillsReport (+3 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.09
Nodes (30): isBoardColumn(), closeExternalCore(), CloseExternalCycle, moveTargets, noticeChannelLabel, OPEN, stageNameByState, settleUnloggedConsumption() (+22 more)

### Community 32 - "toDateOnly"
Cohesion: 0.26
Nodes (14): assertPositive(), CoverageInputError, toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay() (+6 more)

### Community 33 - "@prisma/client"
Cohesion: 0.09
Nodes (30): resolvePaging(), adherenceRouter, resolveScopedBranchIds(), reportsExportRouter, FailedNotice, noResponseRouter, Tx, OverdueCycle (+22 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.07
Nodes (33): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+25 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.06
Nodes (46): canAccessBranch(), findAccessiblePatient(), PatientTenant, findCycle(), labelTemplatesRouter, anchorTime(), formatAddress(), formatDate() (+38 more)

### Community 36 - "reports/export.ts"
Cohesion: 0.14
Nodes (17): daysBetween(), extraBranchMetrics(), delayDaysFor(), buildNoResponseRows(), buildOverdueRows(), buildRows(), Column, csvEscape() (+9 more)

### Community 37 - "roles/router.ts"
Cohesion: 0.11
Nodes (24): Action, actions, ExtraPermission, extraPermissions, isAction(), toPermissionSet(), derivePermissions(), fallbackActions() (+16 more)

### Community 38 - "withTenant"
Cohesion: 0.14
Nodes (28): FakeProvider, withTenant(), cleanOutbox(), OUTBOX_RETENTION_DAYS, PrescriptionSummary, reviewPrescriptions(), planNotices(), processInbound() (+20 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.07
Nodes (49): normalizePhone(), renderNoticeTemplate(), closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening() (+41 more)

### Community 40 - "app.ts"
Cohesion: 0.06
Nodes (45): express, isPlatformOwner(), errorHandler(), requirePlatformOwner(), sessionIsPlatformOwner(), Express, membershipCache, resolveTenant() (+37 more)

### Community 41 - "coverage.ts"
Cohesion: 0.15
Nodes (25): addDays(), calculateCoverageEndOn(), CoverageCycle, coverageEndFromDeliveries(), coverageReachesEndDate(), CoverageSettings, CoverageTreatment, daysRemaining() (+17 more)

### Community 42 - "record"
Cohesion: 0.13
Nodes (19): data, p, logger, createDueCycles(), CreateDueCyclesSummary, doseReminders(), DoseRemindersSummary, generateDoseOccurrences() (+11 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.10
Nodes (28): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), findOrCreateSetting(), updateSetting(), addDays(), day() (+20 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "whatsappCloudProvider.ts"
Cohesion: 0.13
Nodes (13): InboundDeliveryStatus, InboundEvent, MessagingProvider, OutboundTemplateMessage, SendResult, buttonKind(), normalize(), PERMANENT_CODES (+5 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.23
Nodes (11): decryptSecret(), encryptSecret(), keyFrom(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials() (+3 more)

### Community 48 - "verify-pin.ts"
Cohesion: 0.16
Nodes (17): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+9 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.09
Nodes (22): catalogFor(), catalogs, Cell, csvCell(), customOwner, cycleColumns, CycleRow, Def (+14 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (15): pino@^9.6.0, description, eslint@^9.22.0, prettier@^3.5.3, @types/nodemailer@^8.0.2, name, prisma, seed (+7 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "search.ts"
Cohesion: 0.16
Nodes (14): ACCENT_PAIRS, escapeLike(), foldText(), idMatchWhere(), likePattern(), lowerPairs, NUMERIC_TABLES, numericIdMatches() (+6 more)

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

### Community 59 - "medical-specialties/router.ts"
Cohesion: 0.29
Nodes (6): medicalSpecialtiesRouter, specialtyCreate, specialtyFields, specialtyListQuery, specialtyParams, specialtyPatch

### Community 60 - "processInbound.ts"
Cohesion: 0.22
Nodes (12): findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut(), normalizeText() (+4 more)

### Community 61 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 62 - "treatment.ts"
Cohesion: 0.12
Nodes (13): derivedStatuses, treatmentStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput (+5 more)

### Community 64 - "whatsapp.ts"
Cohesion: 0.40
Nodes (5): IngestResult, ingestWhatsappWebhook(), organizationFor(), rank, whatsappWebhookRouter

### Community 65 - "prisma.ts"
Cohesion: 0.10
Nodes (29): main(), allGrants(), PermissionSet, prisma, TenantContext, tenantModels, whereOperations, cache (+21 more)

### Community 66 - "pickupHours.ts"
Cohesion: 0.20
Nodes (13): clock12(), pickupHours, pickupProblem(), usableSchedule(), WEEKDAY_KEYS, WeeklySchedule, daySchedule, hasOpenDay() (+5 more)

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
Cohesion: 0.18
Nodes (6): TelegramInboundEvent, TelegramOutbound, TelegramProvider, FakeTelegramProvider, buttonOf(), parseTelegramUpdate()

### Community 75 - "import.ts"
Cohesion: 0.50
Nodes (3): columnMapping, importPreviewQuery, importRequest

### Community 76 - "companies/router.ts"
Cohesion: 0.06
Nodes (37): companyLinks(), normalizeDomain(), companyIdFromLinkToken(), companyLinkToken(), KEY, signature(), availablePin(), companiesRouter (+29 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "menu-roles.test.ts"
Cohesion: 0.13
Nodes (20): seedMenu(), seedOrganization(), seedUser(), dotenv, menuItemId(), MenuSeed, menuSeeds, PermissionFlags (+12 more)

### Community 79 - "telegramProvider.ts"
Cohesion: 0.31
Nodes (6): MessagingError, ReplyButton, call(), Fetch, telegramApi, Update

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.17
Nodes (8): TelegramBotProvider, fake, getTelegramSetup(), live, TelegramSetup, body(), message, provider()

### Community 82 - "ref_node_crypto"
Cohesion: 0.25
Nodes (4): statuses, today, todayOnly, TOTAL

### Community 83 - "custom-properties/router.ts"
Cohesion: 0.12
Nodes (24): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern (+16 more)

### Community 84 - "delivery.ts"
Cohesion: 0.20
Nodes (9): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLogChannels, noticeLoggedInput, noticePreviewQuery (+1 more)

### Community 86 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 87 - "ApiError"
Cohesion: 0.09
Nodes (39): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+31 more)

### Community 88 - "archiveCycles.ts"
Cohesion: 0.25
Nodes (10): archiveBatch(), archiveCycles(), ArchiveCyclesSummary, ARCHIVED_STAGE_NAMES, archivedStageWhere(), CHILD_TABLES, columnCache, copyToHistory() (+2 more)

### Community 89 - "zod"
Cohesion: 0.13
Nodes (17): zod, optionalPaging, PageResult, PagingQuery, sliceIfPaged(), validateQuery(), branchUpdate, healthConditionsRouter (+9 more)

### Community 90 - "saved-views/router.ts"
Cohesion: 0.24
Nodes (11): validateParams(), family(), handleUniqueName(), requireRead(), requireWrite(), savedViewsRouter, savedViewCreate, savedViewEntity (+3 more)

### Community 91 - "patientWhere"
Cohesion: 0.67
Nodes (3): patientWhere(), idIn(), loadRows()

### Community 97 - "medicalCenter.ts"
Cohesion: 0.21
Nodes (8): medicalCentersRouter, medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 103 - "@prisma/client"
Cohesion: 0.10
Nodes (12): @prisma/client, admin, dbName, admin, prisma, tables, Tx, Agg (+4 more)

### Community 104 - "pagingFields"
Cohesion: 0.13
Nodes (13): pagingFields, patientTransferListQuery, transferHeaders, transferInput, transferListQuery, transferParams, phone, recoveryPin (+5 more)

### Community 106 - "pipelines/router.ts"
Cohesion: 0.38
Nodes (6): columnOf(), defaults, load(), pipelinesRouter, stageCounts(), Tx

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 894 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `tasks/router.ts`, `reports/export.ts`, `roles/router.ts`, `sendNotice.ts`, `app.ts`, `record`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `webhooks/telegram.ts`, `medical-specialties/router.ts`, `processInbound.ts`, `dose-inventory.test.ts`, `whatsapp.ts`, `prisma.ts`, `companies/router.ts`, `doctors/router.ts`, `menu-roles.test.ts`, `ref_node_crypto`, `custom-properties/router.ts`, `reports.test.ts`, `ApiError`, `archiveCycles.ts`, `zod`, `saved-views/router.ts`, `medicalCenter.ts`, `@prisma/client`, `pipelines/router.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1051693404634581 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `Runtime Dependencies`, `dashboard/router.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `tasks/router.ts`, `reports/export.ts`, `roles/router.ts`, `app.ts`, `automation/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `stock.ts`, `medical-specialties/router.ts`, `treatment.ts`, `schemas/settings.ts`, `prisma.ts`, `pickupHours.ts`, `menu/router.ts`, `import.ts`, `companies/router.ts`, `doctors/router.ts`, `custom-properties/router.ts`, `delivery.ts`, `saved-views/router.ts`, `me.ts`, `medicalCenter.ts`, `@prisma/client`, `pagingFields`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `prisma.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06980392156862746 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `treatments/router.ts`, `board/service.ts`, `auth.ts`, `followUp.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `message-templates/router.ts`, `refills.ts`, `test-db.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `tasks/router.ts`, `reports/export.ts`, `roles/router.ts`, `sendNotice.ts`, `app.ts`, `record`, `automation/router.ts`, `withTenant`, `exports/router.ts`, `phase13.test.ts`, `package.json`, `search.ts`, `medical-specialties/router.ts`, `processInbound.ts`, `prisma.ts`, `companies/router.ts`, `doctors/router.ts`, `ref_node_crypto`, `custom-properties/router.ts`, `archiveCycles.ts`, `zod`, `saved-views/router.ts`, `medicalCenter.ts`, `pipelines/router.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.010526315789473684 - nodes in this community are weakly interconnected._