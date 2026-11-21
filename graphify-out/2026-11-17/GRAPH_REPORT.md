# Graph Report - Nueva carpeta  (2026-11-17)

## Corpus Check
- 285 files · ~181,424 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 1941 nodes · 4873 edges · 102 communities (89 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d75fac71`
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
- prisma.ts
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
- incidents/router.ts
- Code Formatting Config
- custom-properties/service.ts
- stock.ts
- Postgres Backup Script
- Postgres Restore Script
- auth.ts
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- TelegramBotProvider
- @prisma/client
- medications/router.ts
- pagination.ts
- sendNotice.ts
- roles/router.ts
- withTenant
- notice-policy.test.ts
- app.ts
- coverage.ts
- seed-test.ts
- automation/router.ts
- withTenant
- provider.ts
- bench-board.ts
- index.ts
- verify-pin.ts
- exports/router.ts
- phase13.test.ts
- package.json
- treatments-phase12.test.ts
- zod
- Fase 2 · Tablero Kanban, existencias e incidencias
- ref_node_crypto
- Fase 3: worker, avisos por WhatsApp y respuestas
- platform-owner-guard.ts
- domain/inventory.ts
- planNotices.ts
- processInbound.ts
- reports.test.ts
- treatment.ts
- evaluatePatients
- toDateOnly
- system-roles.ts
- ApiError
- reports-refills-flow-transfers.test.ts
- record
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
- worker.ts
- telegram-provider.test.ts
- seed-test-roles.ts
- initialize.ts
- resolveTenant
- delivery.ts
- users/router.ts
- dashboard-metrics.ts
- saved-view.ts
- dose-inventory.test.ts
- pagingFields
- branch.ts
- messaging/router.ts
- me.ts
- pipelines.test.ts
- verify-numeric-id.ts
- doctors-medical-module.test.ts
- ref_node_fs
- prisma@^6.19.0
- @types/multer@^1.4.13
- @types/node@^22.13.10
- menu/router.ts
- deal.ts
- pagingFields

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 126 edges
2. `withTenant()` - 121 edges
3. `zod` - 80 edges
4. `puede()` - 66 edges
5. `@prisma/client` - 59 edges
6. `express` - 54 edges
7. `record()` - 46 edges
8. `vitest` - 44 edges
9. `resolveTenant()` - 41 edges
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

## Communities (102 total, 13 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.13
Nodes (16): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+8 more)

### Community 1 - "prisma"
Cohesion: 0.11
Nodes (10): supertest, vitest, app, Context, Role, defs, enabled, Context (+2 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (195): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+187 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.05
Nodes (49): isPrescriptionExpired(), activeDoseSchedule(), assertDateRange(), assertMedication(), assertNotRetroactive(), assertPrescriptionValid(), assertResponsibleMember(), branchLabelById() (+41 more)

### Community 4 - "cycle-transitions.test.ts"
Cohesion: 0.33
Nodes (11): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+3 more)

### Community 5 - "board/service.ts"
Cohesion: 0.11
Nodes (35): subtractDays(), paginate(), baseWhere(), BoardCycle, boardData(), BoardFilters, BoardListFilters, BoardSettings (+27 more)

### Community 6 - "CI Pipeline"
Cohesion: 0.06
Nodes (31): APP_DB_PASSWORD, BETTER_AUTH_SECRET, BETTER_AUTH_URL, DATABASE_URL, DIRECT_URL, NODE_ENV, POSTGRES_DB, POSTGRES_PASSWORD (+23 more)

### Community 7 - "API Contract — Autenticación y Recuperación de Contraseña"
Cohesion: 0.22
Nodes (9): 2. Inicio de sesión, API Contract — Autenticación y Recuperación de Contraseña, Convenciones generales, Cuerpo, Flujo completo de recuperación, Pendientes de integración (producción), `POST /api/auth/sign-in/email`, Respuesta exitosa — `200 OK` (+1 more)

### Community 8 - "Backup Automation"
Cohesion: 0.08
Nodes (23): runs-on, steps, BACKUP_GPG_PUBLIC_KEY, BACKUP_GPG_RECIPIENT, NEON_DIRECT_URL, jobs, backup, name (+15 more)

### Community 9 - "prisma.ts"
Cohesion: 0.11
Nodes (9): statuses, today, todayOnly, TOTAL, TenantContext, tenantModels, whereOperations, Context (+1 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (38): assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), messagesQuery, PatientChange, patientChanges(), patientSortMap (+30 more)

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
Cohesion: 0.08
Nodes (24): RFC-4180, CsvTable, parseCsv(), csvUpload(), Entity, Evaluated, importsRouter, MedicationData (+16 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.11
Nodes (22): requiredBranchScope(), ConsolidatedBranchRow, dashboardRouter, medicationName(), OPEN_INCIDENT_STATUSES, OpenCycle, openCyclesFor(), presentRow() (+14 more)

### Community 21 - "incidents/router.ts"
Cohesion: 0.06
Nodes (46): canAccessBranch(), findAccessiblePatient(), PatientTenant, incidentBranchScope(), findCycle(), assertMember(), assertNotBackToNew(), assertRefs() (+38 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "custom-properties/service.ts"
Cohesion: 0.15
Nodes (19): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern (+11 more)

### Community 24 - "stock.ts"
Cohesion: 0.40
Nodes (4): stockLevels, stockMarkInput, stockMarkParams, stockMarkQuery

### Community 27 - "auth.ts"
Cohesion: 0.19
Nodes (14): better-auth, allowedOrigins, env, schema, auth, recordSessionEvent(), companyIdFromLinkToken(), companyLinkToken() (+6 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.11
Nodes (21): refillCycleStatuses, cyclesRouter, OPEN, boardColumnParams, boardColumnsQuery, boardFilterFields, boardQuery, csvIds (+13 more)

### Community 33 - "@prisma/client"
Cohesion: 0.05
Nodes (57): resolvePaging(), adherenceRouter, Agg, EvaluableCycle, toAggregateRows(), Tx, resolveScopedBranchIds(), buildRows() (+49 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.09
Nodes (25): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+17 more)

### Community 35 - "pagination.ts"
Cohesion: 0.07
Nodes (32): optionalBranchScope(), DEFAULT_ROWS, PageResult, PagingQuery, sliceIfPaged(), findLabelTemplate(), findTemplate(), templatesRouter (+24 more)

### Community 36 - "sendNotice.ts"
Cohesion: 0.13
Nodes (17): countryDialingPlans, defaultNoticeBody(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), ensureCallTask(), finishFailed(), MAX_SEND_ATTEMPTS (+9 more)

### Community 37 - "roles/router.ts"
Cohesion: 0.14
Nodes (17): cache, getRoleAccess(), invalidateRoleAccess(), RoleAccess, assertCanGrant(), countMembers(), duplicateName(), invalidMenu() (+9 more)

### Community 38 - "withTenant"
Cohesion: 0.17
Nodes (24): withTenant(), cleanOutbox(), planNotices(), processInbound(), sendNotice(), main(), daysAgo(), insideWindow() (+16 more)

### Community 39 - "notice-policy.test.ts"
Cohesion: 0.12
Nodes (23): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+15 more)

### Community 40 - "app.ts"
Cohesion: 0.08
Nodes (41): express, PermissionSet, errorHandler(), Express, Request, resolveTenant(), validateBody(), validateParams() (+33 more)

### Community 41 - "coverage.ts"
Cohesion: 0.13
Nodes (26): assertPositive(), calculateCoverageEndOn(), CoverageCycle, CoverageSettings, CoverageTreatment, daysBetween(), daysCovered(), daysRemaining() (+18 more)

### Community 42 - "seed-test.ts"
Cohesion: 0.21
Nodes (10): cookieHeader(), getOrCreateUser(), seedOrganization(), dotenv, admin, dbName, admin, replaceMenu() (+2 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.11
Nodes (27): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), findOrCreateSetting(), addDays(), day(), fireEvent() (+19 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "provider.ts"
Cohesion: 0.13
Nodes (14): InboundDeliveryStatus, InboundEvent, MessagingProvider, OutboundTemplateMessage, SendResult, FakeProvider, buttonKind(), normalize() (+6 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.26
Nodes (11): getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials(), telegramBotProvider(), whatsappProvider(), IngestResult (+3 more)

### Community 48 - "verify-pin.ts"
Cohesion: 0.20
Nodes (15): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+7 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.08
Nodes (23): patientWhere(), catalogs, Cell, csvCell(), customOwner, cycleColumns, CycleRow, Def (+15 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (15): pino@^9.6.0, description, eslint@^9.22.0, prettier@^3.5.3, @types/nodemailer@^8.0.2, name, prisma, seed (+7 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "zod"
Cohesion: 0.31
Nodes (5): zod, Tx, updateSetting(), settingsRouter, settingsPatch

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.14
Nodes (12): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Fase 2 · Tablero Kanban, existencias e incidencias, `incidents`, `medication_stock_marks`, Migraciones, EXPLAIN (ANALYZE, BUFFERS): branch filter, EXPLAIN (ANALYZE, BUFFERS): no filters (+4 more)

### Community 55 - "ref_node_crypto"
Cohesion: 0.23
Nodes (10): decryptSecret(), encryptSecret(), keyFrom(), telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, tell() (+2 more)

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.14
Nodes (14): Conectar el bot, paso a paso, Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Limitaciones de Telegram, Probar con `FakeProvider` (sin enviar nada), Puerta de salida (+6 more)

### Community 57 - "platform-owner-guard.ts"
Cohesion: 0.53
Nodes (4): isPlatformOwner(), requirePlatformOwner(), sessionIsPlatformOwner(), requirePlatformOwner()

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (13): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), LedgerEntry, projectDosesByDay(), ProjectionRow, quantityOf() (+5 more)

### Community 59 - "planNotices.ts"
Cohesion: 0.17
Nodes (15): prisma, applyAction(), callReason(), Cycle, emptySummary(), PlanOptions, planOrganization(), PlanSummary (+7 more)

### Community 60 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 61 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 62 - "treatment.ts"
Cohesion: 0.13
Nodes (12): derivedStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput, treatmentCreate (+4 more)

### Community 63 - "evaluatePatients"
Cohesion: 0.29
Nodes (16): commitHandler(), customCell(), evaluateMedications(), evaluatePatients(), evaluateTreatments(), guard(), issuesToFields(), medicationKey() (+8 more)

### Community 64 - "toDateOnly"
Cohesion: 0.27
Nodes (14): addDays(), CoverageInputError, toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay() (+6 more)

### Community 65 - "system-roles.ts"
Cohesion: 0.28
Nodes (10): main(), allGrants(), ensureMasterMembership(), ensureMasterRole(), findMemberRole(), FULL_ACCESS, isMasterRole(), loadCatalog() (+2 more)

### Community 66 - "ApiError"
Cohesion: 0.11
Nodes (34): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+26 more)

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "record"
Cohesion: 0.29
Nodes (10): currentBalance(), isBelowThreshold(), doseReminders(), DoseRemindersSummary, inventoryAlerts(), InventoryAlertsSummary, finishSent(), systemActor() (+2 more)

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
Cohesion: 0.18
Nodes (8): ReplyButton, TelegramInboundEvent, TelegramOutbound, TelegramProvider, FakeTelegramProvider, buttonOf(), parseTelegramUpdate(), Update

### Community 75 - "maintenance.ts"
Cohesion: 0.36
Nodes (7): localDateString(), generateDoseOccurrences(), GenerateDoseOccurrencesSummary, OUTBOX_RETENTION_DAYS, PrescriptionSummary, reviewPrescriptions(), effectiveSettings()

### Community 76 - "companies/router.ts"
Cohesion: 0.09
Nodes (23): companyLinks(), normalizeDomain(), availablePin(), companiesRouter, companyActivitySelect, CompanyDetailExtra, CompanyRecord, companySelect (+15 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "menu-roles.test.ts"
Cohesion: 0.10
Nodes (27): seedMenu(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags, byOrder(), GrantInput, MenuRow (+19 more)

### Community 79 - "worker.ts"
Cohesion: 0.16
Nodes (9): BigInt, logger, trackRun(), JobName, server, boss, createQueue(), provider (+1 more)

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.16
Nodes (11): MessagingError, call(), Fetch, telegramApi, fake, getTelegramSetup(), live, TelegramSetup (+3 more)

### Community 81 - "seed-test-roles.ts"
Cohesion: 0.21
Nodes (11): Grant, Action, actions, isAction(), toPermissionSet(), derivePermissions(), fallbackActions(), allActions (+3 more)

### Community 82 - "initialize.ts"
Cohesion: 0.33
Nodes (6): seedOrganization(), seedUser(), applyCompanyDefaults(), companyDomain(), initializeOrganization(), OrganizationDetails

### Community 83 - "resolveTenant"
Cohesion: 0.38
Nodes (6): columnOf(), defaults, load(), pipelinesRouter, stageCounts(), Tx

### Community 84 - "delivery.ts"
Cohesion: 0.22
Nodes (8): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLoggedInput, noticePreviewQuery, pickedUpBy

### Community 85 - "users/router.ts"
Cohesion: 0.19
Nodes (10): countMasterHolders(), resolveAssignableRole(), usersRouter, phone, recoveryPin, userCreate, userListQuery, username (+2 more)

### Community 86 - "dashboard-metrics.ts"
Cohesion: 0.36
Nodes (7): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx

### Community 87 - "saved-view.ts"
Cohesion: 0.33
Nodes (5): savedViewCreate, savedViewEntity, savedViewParams, savedViewPatch, savedViewQuery

### Community 88 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 89 - "pagingFields"
Cohesion: 0.11
Nodes (16): pagingFields, conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch, specialtyCreate, specialtyFields (+8 more)

### Community 90 - "branch.ts"
Cohesion: 0.29
Nodes (5): optionalPaging, branchAddressDetails, branchInput, branchListQuery, branchSchema

### Community 91 - "messaging/router.ts"
Cohesion: 0.18
Nodes (11): @prisma/client, accessibleBranchIds(), TenantScope, AuditEvent, assignInput, findOutbox(), idParams, outboxInclude (+3 more)

### Community 103 - "menu/router.ts"
Cohesion: 0.25
Nodes (7): menuCreate, menuFields, menuItemSchema, menuListQuery, menuParams, menuPatch, menuReorder

### Community 104 - "deal.ts"
Cohesion: 0.20
Nodes (9): dealCreate, dealLineItemInput, dealListQuery, dealParams, dealPatch, dealPipelines, dealPriorities, dealStages (+1 more)

### Community 108 - "pagingFields"
Cohesion: 0.22
Nodes (7): medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 856 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma`, `treatments/router.ts`, `board/service.ts`, `prisma.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `incidents/router.ts`, `auth.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `pagination.ts`, `sendNotice.ts`, `roles/router.ts`, `app.ts`, `seed-test.ts`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `zod`, `ref_node_crypto`, `planNotices.ts`, `processInbound.ts`, `reports.test.ts`, `evaluatePatients`, `system-roles.ts`, `ApiError`, `record`, `maintenance.ts`, `companies/router.ts`, `doctors/router.ts`, `initialize.ts`, `resolveTenant`, `users/router.ts`, `dose-inventory.test.ts`, `messaging/router.ts`, `doctors-medical-module.test.ts`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `messaging/router.ts` to `prisma`, `treatments/router.ts`, `board/service.ts`, `prisma.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `incidents/router.ts`, `custom-properties/service.ts`, `test-db.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `pagination.ts`, `sendNotice.ts`, `roles/router.ts`, `notice-policy.test.ts`, `app.ts`, `seed-test.ts`, `automation/router.ts`, `withTenant`, `exports/router.ts`, `phase13.test.ts`, `package.json`, `zod`, `planNotices.ts`, `processInbound.ts`, `system-roles.ts`, `ApiError`, `companies/router.ts`, `doctors/router.ts`, `initialize.ts`, `resolveTenant`, `users/router.ts`, `dashboard-metrics.ts`, `verify-numeric-id.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `prisma` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `board/service.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `incidents/router.ts`, `stock.ts`, `auth.ts`, `cycles/router.ts`, `@prisma/client`, `medications/router.ts`, `pagination.ts`, `roles/router.ts`, `app.ts`, `automation/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `treatment.ts`, `ApiError`, `companies/router.ts`, `doctors/router.ts`, `menu-roles.test.ts`, `resolveTenant`, `delivery.ts`, `users/router.ts`, `saved-view.ts`, `pagingFields`, `branch.ts`, `messaging/router.ts`, `me.ts`, `pipelines.test.ts`, `menu/router.ts`, `deal.ts`, `pagingFields`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.01015228426395939 - nodes in this community are weakly interconnected._