# Graph Report - Nueva carpeta  (2026-11-13)

## Corpus Check
- 284 files · ~178,194 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 1931 nodes · 4852 edges · 103 communities (92 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d75fac71`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- custom-properties/service.ts
- prisma
- OpenAPI Schema Definitions
- treatments/router.ts
- verify-pin.ts
- service.ts
- CI Pipeline
- API Contract — Autenticación y Recuperación de Contraseña
- Backup Automation
- evaluatePatients
- dose.ts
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
- label-templates/router.ts
- Code Formatting Config
- maintenance.ts
- stock.ts
- Postgres Backup Script
- Postgres Restore Script
- ref_node_crypto
- Pino Logger
- Tasks Concept
- test-db.ts
- cycles/router.ts
- cycle-transitions.test.ts
- reports/export.ts
- medications/router.ts
- pagination.ts
- sendNotice.ts
- roles/router.ts
- withTenant
- notice-policy.test.ts
- zod
- coverage.ts
- cycleTransitions.ts
- automation/router.ts
- withTenant
- whatsappCloudProvider.ts
- bench-board.ts
- prisma
- incidents/router.ts
- exports/router.ts
- phase13.test.ts
- package.json
- treatments-phase12.test.ts
- app.ts
- Fase 2 · Tablero Kanban, existencias e incidencias
- ref_node_crypto
- Fase 3: worker, avisos por WhatsApp y respuestas
- variables.ts
- domain/inventory.ts
- medications/router.ts
- processInbound.ts
- reports.test.ts
- seed-perf.ts
- treatment.ts
- toDateOnly
- medicalCenter.ts
- ApiError
- reports-refills-flow-transfers.test.ts
- record
- `POST /api/v1/auth/forgot-password`
- Endpoints
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- provider.ts
- companies/router.ts
- doctors/router.ts
- menu/router.ts
- worker.ts
- telegram-provider.test.ts
- seed-test-roles.ts
- @prisma/client
- resolveTenant
- incidents/router.ts
- system-roles.ts
- saved-view.ts
- planNotices.ts
- dose-inventory.test.ts
- pagingFields
- branch.ts
- telegram.test.ts
- me.ts
- webhooks/telegram.ts
- verify-numeric-id.ts
- doctors-medical-module.test.ts
- ref_node_fs
- optionalBranchScope
- canAccessBranch
- import.ts
- prisma@^6.19.0
- @types/multer@^1.4.13
- @types/node@^22.13.10

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 124 edges
2. `withTenant()` - 120 edges
3. `zod` - 80 edges
4. `puede()` - 66 edges
5. `@prisma/client` - 59 edges
6. `express` - 54 edges
7. `record()` - 45 edges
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

### Community 0 - "custom-properties/service.ts"
Cohesion: 0.15
Nodes (19): checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity, propertyKeyPattern (+11 more)

### Community 1 - "prisma"
Cohesion: 0.08
Nodes (16): supertest, vitest, app, TenantContext, tenantModels, whereOperations, trackRun(), Context (+8 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (195): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+187 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.05
Nodes (48): countryDialingPlans, defaultNoticeBody(), NoticeVariables, waMeUrl(), activeDoseSchedule(), assertDateRange(), assertMedication(), assertNotRetroactive() (+40 more)

### Community 4 - "verify-pin.ts"
Cohesion: 0.22
Nodes (14): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+6 more)

### Community 5 - "service.ts"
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

### Community 9 - "evaluatePatients"
Cohesion: 0.47
Nodes (10): customCell(), evaluatePatients(), evaluateTreatments(), issuesToFields(), normalizeChannel(), normalizeDate(), normalizeKey(), parseBoolean() (+2 more)

### Community 10 - "dose.ts"
Cohesion: 0.14
Nodes (11): doseCorrectInput, doseFrequencyType, doseLogParams, doseRescheduleInput, doseScheduleCreateInput, doseScheduleParams, doseSkipInput, doseTakeInput (+3 more)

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
Cohesion: 0.09
Nodes (28): RFC-4180, CsvTable, parseCsv(), commitHandler(), csvUpload(), Entity, Evaluated, evaluateMedications() (+20 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.09
Nodes (29): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx, requiredBranchScope() (+21 more)

### Community 21 - "label-templates/router.ts"
Cohesion: 0.19
Nodes (11): labelTemplatesRouter, elementBase, labelElement, labelTemplateCreate, labelTemplateFields, labelTemplateListQuery, labelTemplateParams, labelTemplatePatch (+3 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "maintenance.ts"
Cohesion: 0.22
Nodes (10): localDateString(), NoticeHistorySnapshot, NoticeSettingsSnapshot, generateDoseOccurrences(), GenerateDoseOccurrencesSummary, OUTBOX_RETENTION_DAYS, PrescriptionSummary, effectiveSettings() (+2 more)

### Community 24 - "stock.ts"
Cohesion: 0.40
Nodes (4): stockLevels, stockMarkInput, stockMarkParams, stockMarkQuery

### Community 27 - "ref_node_crypto"
Cohesion: 0.11
Nodes (22): seedMenu(), seedOrganization(), seedUser(), dotenv, admin, dbName, admin, replaceMenu() (+14 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.11
Nodes (21): refillCycleStatuses, cyclesRouter, OPEN, boardColumnParams, boardColumnsQuery, boardFilterFields, boardQuery, csvIds (+13 more)

### Community 32 - "cycle-transitions.test.ts"
Cohesion: 0.33
Nodes (11): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+3 more)

### Community 33 - "reports/export.ts"
Cohesion: 0.06
Nodes (51): adherenceRouter, resolveScopedBranchIds(), buildRows(), Column, csvEscape(), exportParams, exportQuery, PATIENT_DATA_TYPES (+43 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.13
Nodes (16): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+8 more)

### Community 35 - "pagination.ts"
Cohesion: 0.17
Nodes (12): DEFAULT_ROWS, PageResult, PagingQuery, sliceIfPaged(), templatesRouter, messageChannel, templateCreate, templateFields (+4 more)

### Community 36 - "sendNotice.ts"
Cohesion: 0.19
Nodes (13): renderNoticeTemplate(), ensureCallTask(), finishFailed(), MAX_SEND_ATTEMPTS, Prepared, recheck(), RecheckResult, SendOutcome (+5 more)

### Community 37 - "roles/router.ts"
Cohesion: 0.08
Nodes (32): byOrder(), Grant, GrantInput, MenuRow, normalizeGrants(), platformOwnerPermissions, resolveVisibleMenu(), VisibleMenuItem (+24 more)

### Community 38 - "withTenant"
Cohesion: 0.17
Nodes (21): FakeProvider, withTenant(), cleanOutbox(), reviewPrescriptions(), planNotices(), processInbound(), sendNotice(), main() (+13 more)

### Community 39 - "notice-policy.test.ts"
Cohesion: 0.14
Nodes (19): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+11 more)

### Community 40 - "zod"
Cohesion: 0.14
Nodes (21): express, zod, PermissionSet, resolvePaging(), Express, Request, resolveTenant(), validateBody() (+13 more)

### Community 41 - "coverage.ts"
Cohesion: 0.14
Nodes (25): assertPositive(), calculateCoverageEndOn(), CoverageCycle, CoverageSettings, CoverageTreatment, daysBetween(), daysCovered(), daysRemaining() (+17 more)

### Community 42 - "cycleTransitions.ts"
Cohesion: 0.13
Nodes (16): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+8 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.11
Nodes (27): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), findOrCreateSetting(), addDays(), day(), fireEvent() (+19 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "whatsappCloudProvider.ts"
Cohesion: 0.11
Nodes (13): InboundDeliveryStatus, InboundEvent, MessagingProvider, buttonKind(), normalize(), PERMANENT_CODES, statusMap, WaCredentials (+5 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "prisma"
Cohesion: 0.10
Nodes (29): cookieHeader(), getOrCreateUser(), seedOrganization(), better-auth, allowedOrigins, env, schema, isPlatformOwner() (+21 more)

### Community 48 - "incidents/router.ts"
Cohesion: 0.13
Nodes (18): incidentBranchScope(), assertMember(), assertRefs(), findIncident(), incidentInclude, incidentsRouter, orderBy, Tenant (+10 more)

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

### Community 53 - "app.ts"
Cohesion: 0.07
Nodes (24): BigInt, errorHandler(), forgotPasswordRouter, registerRouter, body, resetPasswordRouter, TOKEN_INVALID, verifyPinRouter (+16 more)

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.14
Nodes (12): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Fase 2 · Tablero Kanban, existencias e incidencias, `incidents`, `medication_stock_marks`, Migraciones, EXPLAIN (ANALYZE, BUFFERS): branch filter, EXPLAIN (ANALYZE, BUFFERS): no filters (+4 more)

### Community 55 - "ref_node_crypto"
Cohesion: 0.33
Nodes (10): decryptSecret(), encryptSecret(), keyFrom(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials() (+2 more)

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.14
Nodes (14): Conectar el bot, paso a paso, Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Limitaciones de Telegram, Probar con `FakeProvider` (sin enviar nada), Puerta de salida (+6 more)

### Community 57 - "variables.ts"
Cohesion: 0.25
Nodes (12): findAccessiblePatient(), PatientTenant, anchorTime(), formatAddress(), formatDate(), frequencyColumns(), isEvenlySpacedDaily(), LabelValues (+4 more)

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (13): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), LedgerEntry, projectDosesByDay(), ProjectionRow, quantityOf() (+5 more)

### Community 59 - "medications/router.ts"
Cohesion: 0.22
Nodes (9): attachmentSelect, medicationsRouter, ongoingTreatmentWhere, fields, medicationAttachmentParams, medicationCreate, medicationListQuery, medicationParams (+1 more)

### Community 60 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 61 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 62 - "seed-perf.ts"
Cohesion: 0.29
Nodes (4): statuses, today, todayOnly, TOTAL

### Community 63 - "treatment.ts"
Cohesion: 0.14
Nodes (12): derivedStatuses, treatmentStatuses, coverageAdjustInput, isoDate, prescriptionRenewInput, reason, statusReasonInput, treatmentCreate (+4 more)

### Community 64 - "toDateOnly"
Cohesion: 0.24
Nodes (16): addDays(), CoverageInputError, isPrescriptionExpired(), toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion (+8 more)

### Community 65 - "medicalCenter.ts"
Cohesion: 0.22
Nodes (7): medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 66 - "ApiError"
Cohesion: 0.10
Nodes (36): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+28 more)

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
Cohesion: 0.21
Nodes (5): OutboundTemplateMessage, SendResult, TelegramOutbound, TelegramProvider, FakeTelegramProvider

### Community 75 - "provider.ts"
Cohesion: 0.21
Nodes (9): MessagingError, ReplyButton, TelegramInboundEvent, call(), Fetch, telegramApi, buttonOf(), parseTelegramUpdate() (+1 more)

### Community 76 - "companies/router.ts"
Cohesion: 0.07
Nodes (33): companyLinks(), normalizeDomain(), availablePin(), companiesRouter, companyActivitySelect, CompanyDetailExtra, CompanyRecord, companySelect (+25 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.18
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "menu/router.ts"
Cohesion: 0.25
Nodes (7): menuCreate, menuFields, menuItemSchema, menuListQuery, menuParams, menuPatch, menuReorder

### Community 79 - "worker.ts"
Cohesion: 0.25
Nodes (8): JobName, JobQueue, JOBS, SendNoticeData, boss, createQueue(), provider, queue

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.18
Nodes (7): TelegramBotProvider, fake, getTelegramSetup(), live, TelegramSetup, message, provider()

### Community 81 - "seed-test-roles.ts"
Cohesion: 0.28
Nodes (7): Action, actions, toPermissionSet(), allActions, commonMenu, FixtureRole, fixtureRoles

### Community 82 - "@prisma/client"
Cohesion: 0.10
Nodes (17): @prisma/client, accessibleBranchIds(), TenantScope, Tx, updateSetting(), assignInput, findOutbox(), idParams (+9 more)

### Community 83 - "resolveTenant"
Cohesion: 0.31
Nodes (6): columnOf(), defaults, load(), stageCounts(), Tx, pipelineUpdate

### Community 84 - "incidents/router.ts"
Cohesion: 0.13
Nodes (16): assertAssignee(), include, tasksRouter, Tx, dueAtField, filterAliases, parseTaskFilter(), taskCreate (+8 more)

### Community 85 - "system-roles.ts"
Cohesion: 0.12
Nodes (25): main(), allGrants(), cache, getRoleAccess(), invalidateRoleAccess(), RoleAccess, toDto(), assertCanAssignRole() (+17 more)

### Community 86 - "saved-view.ts"
Cohesion: 0.33
Nodes (5): savedViewCreate, savedViewEntity, savedViewParams, savedViewPatch, savedViewQuery

### Community 87 - "planNotices.ts"
Cohesion: 0.29
Nodes (9): applyAction(), callReason(), Cycle, emptySummary(), PlanOptions, planOrganization(), PlanSummary, Tx (+1 more)

### Community 88 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 89 - "pagingFields"
Cohesion: 0.11
Nodes (16): pagingFields, conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch, specialtyCreate, specialtyFields (+8 more)

### Community 90 - "branch.ts"
Cohesion: 0.29
Nodes (5): optionalPaging, branchAddressDetails, branchInput, branchListQuery, branchSchema

### Community 91 - "telegram.test.ts"
Cohesion: 0.57
Nodes (5): botToken(), chatId(), messageUpdate(), telegramScenario(), unique()

### Community 93 - "webhooks/telegram.ts"
Cohesion: 0.39
Nodes (7): telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, telegramWebhookRouter, tell(), TEXT_LINKED()

### Community 97 - "optionalBranchScope"
Cohesion: 0.50
Nodes (4): optionalBranchScope(), findLabelTemplate(), findTemplate(), findTask()

### Community 98 - "canAccessBranch"
Cohesion: 0.50
Nodes (4): canAccessBranch(), findCycle(), resolveLinks(), assertBranch()

### Community 99 - "import.ts"
Cohesion: 0.50
Nodes (3): columnMapping, importPreviewQuery, importRequest

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 849 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma`, `treatments/router.ts`, `service.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `label-templates/router.ts`, `maintenance.ts`, `ref_node_crypto`, `cycles/router.ts`, `reports/export.ts`, `pagination.ts`, `sendNotice.ts`, `roles/router.ts`, `zod`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `prisma`, `incidents/router.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `ref_node_crypto`, `medications/router.ts`, `processInbound.ts`, `reports.test.ts`, `seed-perf.ts`, `record`, `companies/router.ts`, `doctors/router.ts`, `@prisma/client`, `resolveTenant`, `incidents/router.ts`, `system-roles.ts`, `planNotices.ts`, `dose-inventory.test.ts`, `telegram.test.ts`, `webhooks/telegram.ts`, `doctors-medical-module.test.ts`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `prisma` be split into smaller, more focused modules?**
  _Cohesion score 0.08325624421831637 - nodes in this community are weakly interconnected._
- **Why does `FakeProvider` connect `withTenant` to `TelegramProvider`, `whatsappCloudProvider.ts`, `ref_node_crypto`, `Fase 3: worker, avisos por WhatsApp y respuestas`, `telegram.test.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.01015228426395939 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `verify-pin.ts`, `service.ts`, `dose.ts`, `Patient Management API`, `Runtime Dependencies`, `dashboard/router.ts`, `label-templates/router.ts`, `stock.ts`, `cycles/router.ts`, `reports/export.ts`, `pagination.ts`, `roles/router.ts`, `automation/router.ts`, `prisma`, `incidents/router.ts`, `exports/router.ts`, `package.json`, `app.ts`, `medications/router.ts`, `treatment.ts`, `medicalCenter.ts`, `companies/router.ts`, `doctors/router.ts`, `menu/router.ts`, `@prisma/client`, `resolveTenant`, `incidents/router.ts`, `system-roles.ts`, `saved-view.ts`, `pagingFields`, `branch.ts`, `me.ts`, `import.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `treatments/router.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._