# Graph Report - Nueva carpeta  (2026-11-25)

## Corpus Check
- 304 files · ~189,748 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 2014 nodes · 5096 edges · 103 communities (91 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5729b397`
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
- prisma
- Code Formatting Config
- createTreatment
- label-templates/router.ts
- Postgres Backup Script
- Postgres Restore Script
- variables.ts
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
- zod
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
- prisma.ts
- Fase 2 · Tablero Kanban, existencias e incidencias
- webhooks/telegram.ts
- Fase 3: worker, avisos por WhatsApp y respuestas
- app.ts
- domain/inventory.ts
- incidents/router.ts
- processInbound.ts
- system-roles.ts
- treatment.ts
- tenant.ts
- branch.ts
- users/router.ts
- dose-units/router.ts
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
- health-conditions/router.ts
- telegram-provider.test.ts
- seed-test-roles.ts
- initialize.ts
- stock.ts
- delivery.ts
- verify-numeric-id.ts
- reports.test.ts
- ApiError
- dose-inventory.test.ts
- pagination.ts
- patient-access.ts
- me.ts
- doctors-medical-module.test.ts
- ref_node_crypto
- medicalCenter.ts
- TelegramBotProvider
- ref_node_fs
- dotenv
- transfer.ts
- cancelledStage.ts
- prisma@^6.19.0
- @types/multer@^1.4.13
- @types/node@^22.13.10

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 134 edges
2. `withTenant()` - 122 edges
3. `zod` - 82 edges
4. `puede()` - 68 edges
5. `@prisma/client` - 62 edges
6. `express` - 55 edges
7. `record()` - 51 edges
8. `vitest` - 45 edges
9. `resolveTenant()` - 43 edges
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

## Communities (103 total, 12 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.12
Nodes (17): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+9 more)

### Community 1 - "prisma"
Cohesion: 0.11
Nodes (10): supertest, vitest, app, trackRun(), Context, Role, defs, Context (+2 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (196): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+188 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.06
Nodes (37): countryDialingPlans, defaultNoticeBody(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), branchLabelById(), branchScope(), changeDate() (+29 more)

### Community 4 - "cycle-transitions.test.ts"
Cohesion: 0.33
Nodes (11): insertionIndex(), needsRebalance(), NeighbourInput, POSITION_EPSILON, POSITION_STEP, positionBetween(), positionsAfterInsert(), spreadPositions() (+3 more)

### Community 5 - "board/service.ts"
Cohesion: 0.09
Nodes (41): baseWhere(), BoardCycle, boardData(), BoardFilters, BoardLane, BoardListFilters, BoardSettings, cardInclude (+33 more)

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
Cohesion: 0.27
Nodes (11): better-auth, isPlatformOwner(), assertCompanyAllowsLogin(), auth, recordSessionEvent(), sendMail(), requirePlatformOwner(), sessionIsPlatformOwner() (+3 more)

### Community 10 - "followUp.ts"
Cohesion: 0.12
Nodes (21): allowedNext(), canFollowUp(), followUpChannels, FollowUpField, FollowUpState, followUpStates, FollowUpValues, isClosingState() (+13 more)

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
Cohesion: 0.05
Nodes (66): RFC-4180, checkValue(), isDate(), isDateTime(), isEmpty(), PropertyDef, propertyEntities, PropertyEntity (+58 more)

### Community 18 - "Max Care API"
Cohesion: 0.16
Nodes (11): Backup and Restore Scripts, Better Auth, DB Guard (tests/db-guard.ts), Docker Compose, GitHub Actions CI, Max Care API, Neon (PostgreSQL cloud), OpenAPI JSON (from Zod schemas) (+3 more)

### Community 19 - "transfers.test.ts"
Cohesion: 0.25
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 20 - "dashboard/router.ts"
Cohesion: 0.09
Nodes (29): computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere(), sumDashboardCountRows(), sumDashboardCounts(), Tx, requiredBranchScope() (+21 more)

### Community 21 - "prisma"
Cohesion: 0.17
Nodes (14): cookieHeader(), getOrCreateUser(), seedOrganization(), allowedOrigins, env, schema, logger, prisma (+6 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "createTreatment"
Cohesion: 0.13
Nodes (22): closeExternalCore(), activeDoseSchedule(), applyDoseScheduleVersion(), applyPendingDoseSchedule(), assertDateRange(), assertMedication(), assertNotRetroactive(), assertPrescriptionValid() (+14 more)

### Community 24 - "label-templates/router.ts"
Cohesion: 0.17
Nodes (14): optionalBranchScope(), findLabelTemplate(), labelTemplatesRouter, findTemplate(), findTask(), elementBase, labelElement, labelTemplateCreate (+6 more)

### Community 27 - "variables.ts"
Cohesion: 0.24
Nodes (11): anchorTime(), formatAddress(), formatDate(), frequencyColumns(), isEvenlySpacedDaily(), LabelValues, resolveLabelValues(), ScheduleLike (+3 more)

### Community 30 - "test-db.ts"
Cohesion: 0.25
Nodes (5): admin, adminUrl, database, env, steps

### Community 31 - "cycles/router.ts"
Cohesion: 0.10
Nodes (25): CloseExternalCycle, cyclesRouter, moveTargets, noticeChannelLabel, OPEN, stageNameByState, boardColumnParams, boardFilterFields (+17 more)

### Community 32 - "toDateOnly"
Cohesion: 0.28
Nodes (13): CoverageInputError, toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay(), GeneratedOccurrence (+5 more)

### Community 33 - "@prisma/client"
Cohesion: 0.05
Nodes (65): @prisma/client, accessibleBranchIds(), TenantScope, Tx, validateQuery(), branchScope(), branchUpdate, adherenceRouter (+57 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.13
Nodes (16): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+8 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.11
Nodes (19): assertAssignee(), eventInclude, include, tasksRouter, Tx, activeTaskStatuses, dueAtField, filterAliases (+11 more)

### Community 36 - "worker.ts"
Cohesion: 0.12
Nodes (18): BigInt, ensureCallTask(), finishFailed(), MAX_SEND_ATTEMPTS, Prepared, RecheckResult, SendOutcome, STALE_SENDING_MS (+10 more)

### Community 37 - "roles/router.ts"
Cohesion: 0.11
Nodes (20): normalizeGrants(), withPlatformOwnerGrants(), invalidateRoleAccess(), assertCanGrant(), countMembers(), duplicateName(), invalidMenu(), masterLocked() (+12 more)

### Community 38 - "withTenant"
Cohesion: 0.17
Nodes (25): withTenant(), cleanOutbox(), planNotices(), processInbound(), sendNotice(), createQueue(), main(), daysAgo() (+17 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.10
Nodes (34): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+26 more)

### Community 40 - "zod"
Cohesion: 0.11
Nodes (22): express, zod, updateSetting(), validateBody(), body, forgotPasswordRouter, templatesRouter, columnOf() (+14 more)

### Community 41 - "coverage.ts"
Cohesion: 0.13
Nodes (28): addDays(), assertPositive(), calculateCoverageEndOn(), CoverageCycle, CoverageSettings, CoverageTreatment, daysBetween(), daysRemaining() (+20 more)

### Community 42 - "record"
Cohesion: 0.22
Nodes (13): currentBalance(), isBelowThreshold(), doseReminders(), DoseRemindersSummary, inventoryAlerts(), InventoryAlertsSummary, OUTBOX_RETENTION_DAYS, PrescriptionSummary (+5 more)

### Community 43 - "automation/router.ts"
Cohesion: 0.10
Nodes (29): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), findOrCreateSetting(), addDays(), day(), fireEvent() (+21 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "whatsappCloudProvider.ts"
Cohesion: 0.14
Nodes (11): InboundDeliveryStatus, InboundEvent, MessagingProvider, OutboundTemplateMessage, FakeProvider, buttonKind(), normalize(), PERMANENT_CODES (+3 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.44
Nodes (8): decryptSecret(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials(), telegramBotProvider(), whatsappProvider()

### Community 48 - "verify-pin.ts"
Cohesion: 0.13
Nodes (20): seedUser(), createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken() (+12 more)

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

### Community 53 - "prisma.ts"
Cohesion: 0.13
Nodes (8): statuses, today, todayOnly, TOTAL, TenantContext, tenantModels, whereOperations, enabled

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.14
Nodes (12): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Fase 2 · Tablero Kanban, existencias e incidencias, `incidents`, `medication_stock_marks`, Migraciones, EXPLAIN (ANALYZE, BUFFERS): branch filter, EXPLAIN (ANALYZE, BUFFERS): no filters (+4 more)

### Community 55 - "webhooks/telegram.ts"
Cohesion: 0.48
Nodes (6): telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, tell(), TEXT_LINKED()

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.14
Nodes (14): Conectar el bot, paso a paso, Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Limitaciones de Telegram, Probar con `FakeProvider` (sin enviar nada), Puerta de salida (+6 more)

### Community 57 - "app.ts"
Cohesion: 0.07
Nodes (23): errorHandler(), registerRouter, boardRouter, branchesRouter, healthRouter, jobsRouter, meRouter, assignInput (+15 more)

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (13): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), LedgerEntry, projectDosesByDay(), ProjectionRow, quantityOf() (+5 more)

### Community 59 - "incidents/router.ts"
Cohesion: 0.14
Nodes (17): incidentBranchScope(), assertNotBackToNew(), findIncident(), incidentInclude, incidentsRouter, orderBy, Tenant, Tx (+9 more)

### Community 60 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 61 - "system-roles.ts"
Cohesion: 0.23
Nodes (14): main(), allGrants(), ensureMasterMembership(), toDto(), assertCanAssignRole(), ensureMasterRole(), findMemberRole(), FULL_ACCESS (+6 more)

### Community 62 - "treatment.ts"
Cohesion: 0.12
Nodes (13): derivedStatuses, treatmentStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput (+5 more)

### Community 63 - "tenant.ts"
Cohesion: 0.33
Nodes (7): PermissionSet, cache, getRoleAccess(), RoleAccess, Express, Request, resolveTenant()

### Community 64 - "branch.ts"
Cohesion: 0.29
Nodes (5): optionalPaging, branchAddressDetails, branchInput, branchListQuery, branchSchema

### Community 65 - "users/router.ts"
Cohesion: 0.19
Nodes (10): countMasterHolders(), resolveAssignableRole(), usersRouter, phone, recoveryPin, userCreate, userListQuery, username (+2 more)

### Community 66 - "dose-units/router.ts"
Cohesion: 0.24
Nodes (8): validateParams(), DEFAULT_DOSE_UNITS, doseUnitsRouter, nameInUse(), doseUnitCreate, doseUnitFields, doseUnitParams, doseUnitPatch

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "menu/router.ts"
Cohesion: 0.18
Nodes (13): assertParent(), audit(), conflict(), menuRouter, orderBy, select, menuCreate, menuFields (+5 more)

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
Cohesion: 0.19
Nodes (9): SendResult, ReplyButton, TelegramInboundEvent, TelegramOutbound, TelegramProvider, FakeTelegramProvider, buttonOf(), parseTelegramUpdate() (+1 more)

### Community 75 - "maintenance.ts"
Cohesion: 0.48
Nodes (5): consumptionStartDate(), localDateString(), generateDoseOccurrences(), GenerateDoseOccurrencesSummary, effectiveSettings()

### Community 76 - "companies/router.ts"
Cohesion: 0.06
Nodes (36): companyLinks(), normalizeDomain(), companyIdFromLinkToken(), companyLinkToken(), KEY, signature(), companiesRouter, companyActivitySelect (+28 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "menu-roles.test.ts"
Cohesion: 0.21
Nodes (14): byOrder(), Grant, GrantInput, MenuRow, platformOwnerPermissions, resolveVisibleMenu(), VisibleMenuItem, isAction() (+6 more)

### Community 79 - "health-conditions/router.ts"
Cohesion: 0.29
Nodes (6): healthConditionsRouter, conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.15
Nodes (11): MessagingError, call(), Fetch, telegramApi, fake, getTelegramSetup(), live, TelegramSetup (+3 more)

### Community 81 - "seed-test-roles.ts"
Cohesion: 0.28
Nodes (7): Action, actions, toPermissionSet(), allActions, commonMenu, FixtureRole, fixtureRoles

### Community 82 - "initialize.ts"
Cohesion: 0.18
Nodes (15): seedMenu(), seedOrganization(), replaceMenu(), seedOrganization(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags (+7 more)

### Community 83 - "stock.ts"
Cohesion: 0.40
Nodes (4): stockLevels, stockMarkInput, stockMarkParams, stockMarkQuery

### Community 84 - "delivery.ts"
Cohesion: 0.20
Nodes (9): cycleParams, deliveryHeaders, deliveryInput, isoDate, messageChannel, noticeLogChannels, noticeLoggedInput, noticePreviewQuery (+1 more)

### Community 86 - "reports.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 87 - "ApiError"
Cohesion: 0.09
Nodes (40): puede(), ApiError, requirePermission(), requirePermission(), requireManage(), requirePermission(), requirePermission(), requirePermission() (+32 more)

### Community 88 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 89 - "pagination.ts"
Cohesion: 0.10
Nodes (22): DEFAULT_ROWS, PageResult, paginate(), pagingFields, PagingQuery, resolvePaging(), sliceIfPaged(), medicalSpecialtiesRouter (+14 more)

### Community 91 - "patient-access.ts"
Cohesion: 0.24
Nodes (10): canAccessBranch(), findAccessiblePatient(), PatientTenant, patientWhere(), findCycle(), loadRows(), assertMember(), assertRefs() (+2 more)

### Community 96 - "ref_node_crypto"
Cohesion: 0.23
Nodes (5): encryptSecret(), keyFrom(), WhatsAppCloudProvider, message, provider()

### Community 97 - "medicalCenter.ts"
Cohesion: 0.21
Nodes (8): medicalCentersRouter, medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 103 - "dotenv"
Cohesion: 0.33
Nodes (4): dotenv, admin, dbName, admin

### Community 104 - "transfer.ts"
Cohesion: 0.33
Nodes (5): patientTransferListQuery, transferHeaders, transferInput, transferListQuery, transferParams

### Community 106 - "cancelledStage.ts"
Cohesion: 0.39
Nodes (7): branchScope(), loadCycleCard(), moveCycleTx(), assertNotCancelled(), isInCancelledStage(), stageNameFor(), Tx

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 879 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `prisma`, `label-templates/router.ts`, `cycles/router.ts`, `@prisma/client`, `tasks/router.ts`, `worker.ts`, `roles/router.ts`, `sendNotice.ts`, `zod`, `record`, `automation/router.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `prisma.ts`, `webhooks/telegram.ts`, `app.ts`, `incidents/router.ts`, `processInbound.ts`, `system-roles.ts`, `tenant.ts`, `users/router.ts`, `dose-units/router.ts`, `menu/router.ts`, `maintenance.ts`, `companies/router.ts`, `doctors/router.ts`, `health-conditions/router.ts`, `initialize.ts`, `reports.test.ts`, `ApiError`, `dose-inventory.test.ts`, `pagination.ts`, `doctors-medical-module.test.ts`, `medicalCenter.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12105263157894737 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `board/service.ts`, `auth.ts`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `prisma`, `label-templates/router.ts`, `cycles/router.ts`, `@prisma/client`, `tasks/router.ts`, `roles/router.ts`, `automation/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `app.ts`, `incidents/router.ts`, `treatment.ts`, `tenant.ts`, `branch.ts`, `users/router.ts`, `dose-units/router.ts`, `menu/router.ts`, `companies/router.ts`, `doctors/router.ts`, `health-conditions/router.ts`, `stock.ts`, `delivery.ts`, `ApiError`, `pagination.ts`, `me.ts`, `medicalCenter.ts`, `transfer.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `prisma` be split into smaller, more focused modules?**
  _Cohesion score 0.10810810810810811 - nodes in this community are weakly interconnected._
- **Why does `FakeProvider` connect `whatsappCloudProvider.ts` to `Fase 3: worker, avisos por WhatsApp y respuestas`, `withTenant`, `index.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.010101010101010102 - nodes in this community are weakly interconnected._