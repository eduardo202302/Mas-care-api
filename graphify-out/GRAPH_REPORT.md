# Graph Report - Nueva carpeta  (2026-12-03)

## Corpus Check
- 330 files · ~194,359 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .toml 1)

## Summary
- 2058 nodes · 5247 edges · 108 communities (96 shown, 12 thin omitted)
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
- message-templates/router.ts
- Postgres Backup Script
- Postgres Restore Script
- refills.ts
- Pino Logger
- Tasks Concept
- @prisma/client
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
- branches/router.ts
- domain/inventory.ts
- label-templates/router.ts
- verify-pin.ts
- dose-inventory.test.ts
- adherence.ts
- treatments-flow.ts
- no-response.ts
- tenant.ts
- followUp.ts
- reports-refills-flow-transfers.test.ts
- record.ts
- `POST /api/v1/auth/forgot-password`
- Telegram como segundo canal
- `POST /api/v1/register`
- `POST /api/v1/auth/verify-pin`
- `POST /api/v1/auth/reset-password`
- TelegramProvider
- validate.ts
- companies/router.ts
- doctors/router.ts
- saved-views/router.ts
- medical-specialties/router.ts
- telegram-provider.test.ts
- TelegramBotProvider
- ref_node_crypto
- seed.ts
- delivery.ts
- cycle-transitions.test.ts
- reports.test.ts
- ApiError
- archiveCycles.ts
- health-conditions/router.ts
- reports/router.ts
- variables.ts
- me.ts
- patient-access.ts
- cycleFollowUp.ts
- prisma@^6.19.0
- @types/multer@^1.4.13
- medicalCenter.ts
- @types/node@^22.13.10
- seed-test.ts
- seed-perf.ts
- branch-scope.ts
- ref_node_fs
- transfers.ts
- telegramScenario
- external-purchase.ts
- pipelines/router.ts
- schemas/settings.ts

## God Nodes (most connected - your core abstractions)
1. `ApiError` - 129 edges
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

## Communities (108 total, 12 thin omitted)

### Community 0 - "cycleTransitions.ts"
Cohesion: 0.12
Nodes (17): BoardColumn, boardColumnLabels, boardColumns, canMoveCycle(), ClosedCycleStatus, closedCycleStatuses, CycleMoveErrorCode, CycleMoveValidation (+9 more)

### Community 1 - "prisma.ts"
Cohesion: 0.07
Nodes (19): supertest, vitest, app, TenantContext, tenantModels, whereOperations, trackRun(), Context (+11 more)

### Community 2 - "OpenAPI Schema Definitions"
Cohesion: 0.01
Nodes (188): Activity, ActivityInput, ActivityListQuery, AdherenceByBranch, AdherenceByMedication, AdherenceByMonth, AdherenceResponse, AutomationSettings (+180 more)

### Community 3 - "treatments/router.ts"
Cohesion: 0.07
Nodes (40): fireEvent(), assertBranch(), assertDateRange(), assertResponsibleMember(), branchLabelById(), branchScope(), changeDate(), changeText() (+32 more)

### Community 4 - "pagingFields"
Cohesion: 0.12
Nodes (15): pagingFields, dealCreate, dealLineItemInput, dealListQuery, dealParams, dealPatch, dealPipelines, dealPriorities (+7 more)

### Community 5 - "board/service.ts"
Cohesion: 0.10
Nodes (36): baseWhere(), BoardCycle, boardData(), BoardFilters, BoardLane, BoardListFilters, BoardSettings, cardInclude (+28 more)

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
Cohesion: 0.19
Nodes (15): better-auth, allowedOrigins, env, schema, isPlatformOwner(), assertCompanyAllowsLogin(), auth, recordSessionEvent() (+7 more)

### Community 10 - "record"
Cohesion: 0.13
Nodes (27): data, p, subtractDays(), currentBalance(), consumptionStartDate(), localDateString(), createDueCycles(), CreateDueCyclesSummary (+19 more)

### Community 11 - "Patient Management API"
Cohesion: 0.06
Nodes (39): assertNoDuplicates(), assertResponsibleMember(), branchLabelById(), changeDate(), changeText(), channelLabel(), DUPLICATE_MESSAGES, messagesQuery (+31 more)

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
Cohesion: 0.05
Nodes (56): automationRuleCatalog, AutomationRuleKey, automationRuleKeys, reminderTaskFor(), computeDashboardCounts(), DashboardCounts, DashboardCountSettings, noResponseWhere() (+48 more)

### Community 21 - "app.ts"
Cohesion: 0.10
Nodes (23): express, BigInt, errorHandler(), logger, prisma, registerRouter, registration, body (+15 more)

### Community 22 - "Code Formatting Config"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 23 - "treatment.ts"
Cohesion: 0.13
Nodes (12): treatmentStatuses, coverageAdjustInput, endNotBeforeStartIssue, isoDate, prescriptionRenewInput, reason, statusReasonInput, treatmentCreate (+4 more)

### Community 24 - "message-templates/router.ts"
Cohesion: 0.17
Nodes (13): DEFAULT_ROWS, optionalPaging, PageResult, PagingQuery, sliceIfPaged(), templatesRouter, messageChannel, templateCreate (+5 more)

### Community 27 - "refills.ts"
Cohesion: 0.21
Nodes (12): addPackages(), FORECAST_HORIZON_DAYS, getRefillsData(), keyFor(), MedicationLite, medicationName(), packagesFor(), RefillsReport (+4 more)

### Community 30 - "@prisma/client"
Cohesion: 0.11
Nodes (11): @prisma/client, admin, dbName, admin, admin, adminUrl, database, env (+3 more)

### Community 31 - "cycles/router.ts"
Cohesion: 0.11
Nodes (24): CloseExternalCycle, moveTargets, noticeChannelLabel, OPEN, stageNameByState, boardFilterFields, csvIds, cycleBatchInput (+16 more)

### Community 32 - "messaging/router.ts"
Cohesion: 0.20
Nodes (9): assignInput, findOutbox(), idParams, inboundRouter, outboxInclude, outboxQuery, outboxRouter, outboxScope() (+1 more)

### Community 33 - "reports/export.ts"
Cohesion: 0.11
Nodes (21): daysBetween(), extraBranchMetrics(), delayDaysFor(), buildAdherenceRows(), buildNoResponseRows(), buildOverdueRows(), buildRows(), Column (+13 more)

### Community 34 - "medications/router.ts"
Cohesion: 0.07
Nodes (33): authorizationDocumentAbsolutePath(), authorizationDocumentRelativePath(), authorizationDocumentUpload, diskStorageFor(), DOCUMENT_MIME_TYPES, ensureOrgDir(), IMAGE_MIME_TYPES, medicationAttachmentAbsolutePath (+25 more)

### Community 35 - "tasks/router.ts"
Cohesion: 0.10
Nodes (20): assertAssignee(), eventInclude, include, requirePermission(), tasksRouter, Tx, activeTaskStatuses, dueAtField (+12 more)

### Community 36 - "processInbound.ts"
Cohesion: 0.21
Nodes (13): normalizePhone(), findPatient(), findTelegramPatient(), handle(), Inbound, InboundKind, InboundSummary, isOptOut() (+5 more)

### Community 37 - "permissions.ts"
Cohesion: 0.29
Nodes (8): Action, actions, ExtraPermission, toPermissionSet(), allActions, commonMenu, FixtureRole, fixtureRoles

### Community 38 - "withTenant"
Cohesion: 0.21
Nodes (18): withTenant(), cleanOutbox(), planNotices(), processInbound(), sendNotice(), daysAgo(), insideWindow(), loginOwnerB() (+10 more)

### Community 39 - "sendNotice.ts"
Cohesion: 0.12
Nodes (23): closedCycleStatuses, daysUntil(), decideNextAction(), localMinutesOfDay(), minutesSinceMidnight(), nextWindowOpening(), NoticeAction, NoticeActionType (+15 more)

### Community 40 - "dose-units/router.ts"
Cohesion: 0.27
Nodes (7): DEFAULT_DOSE_UNITS, doseUnitsRouter, nameInUse(), doseUnitCreate, doseUnitFields, doseUnitParams, doseUnitPatch

### Community 41 - "coverage.ts"
Cohesion: 0.15
Nodes (25): addDays(), calculateCoverageEndOn(), CoverageCycle, coverageEndFromDeliveries(), coverageReachesEndDate(), CoverageSettings, CoverageTreatment, daysRemaining() (+17 more)

### Community 42 - "sendNotice.ts"
Cohesion: 0.07
Nodes (44): countryDialingPlans, defaultNoticeBody(), NoticeVariables, renderNoticeTemplate(), waMeUrl(), generateDoseOccurrences(), GenerateDoseOccurrencesSummary, OUTBOX_RETENTION_DAYS (+36 more)

### Community 43 - "zod"
Cohesion: 0.15
Nodes (15): zod, clock12(), pickupProblem(), usableSchedule(), WEEKDAY_KEYS, WeeklySchedule, branchAddressDetails, branchSchema (+7 more)

### Community 44 - "withTenant"
Cohesion: 0.20
Nodes (8): addDays(), Context, createTreatment(), iso(), openCycle(), Role, today, todayOnly

### Community 45 - "provider.ts"
Cohesion: 0.15
Nodes (12): InboundDeliveryStatus, InboundEvent, MessagingProvider, OutboundTemplateMessage, SendResult, FakeProvider, buttonKind(), normalize() (+4 more)

### Community 46 - "bench-board.ts"
Cohesion: 0.15
Nodes (12): agent, branches, branchMetrics, explain(), globalMetrics, lastBody, me, metrics() (+4 more)

### Community 47 - "index.ts"
Cohesion: 0.44
Nodes (8): decryptSecret(), getProvider(), getTelegramProvider(), isFake(), loadTelegramToken(), loadWhatsappCredentials(), telegramBotProvider(), whatsappProvider()

### Community 48 - "verify-pin.ts"
Cohesion: 0.08
Nodes (36): seedMenu(), main(), menuItemId(), MenuSeed, menuSeeds, PermissionFlags, allGrants(), byOrder() (+28 more)

### Community 49 - "exports/router.ts"
Cohesion: 0.06
Nodes (35): ACCENT_PAIRS, accentInsensitiveIds(), escapeLike(), foldText(), idIn(), likePattern(), lowerPairs, NUMERIC_TABLES (+27 more)

### Community 50 - "phase13.test.ts"
Cohesion: 0.24
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 51 - "package.json"
Cohesion: 0.12
Nodes (15): pino@^9.6.0, description, eslint@^9.22.0, prettier@^3.5.3, @types/nodemailer@^8.0.2, name, prisma, seed (+7 more)

### Community 52 - "treatments-phase12.test.ts"
Cohesion: 0.28
Nodes (7): addDays(), Context, createTreatment(), iso(), Role, today, todayOnly

### Community 53 - "toDateOnly"
Cohesion: 0.26
Nodes (14): assertPositive(), CoverageInputError, toDateOnly(), toNumber(), activeVersionOnDate(), DoseFrequencyType, DoseScheduleVersion, equivalentIntakesPerDay() (+6 more)

### Community 54 - "Fase 2 · Tablero Kanban, existencias e incidencias"
Cohesion: 0.11
Nodes (16): Cambios en tablas existentes, Ejemplo de `GET /api/v1/board`, Endpoints, Existencias, Fase 2 · Tablero Kanban y existencias, Filtros comunes, `medication_stock_marks`, Migraciones (+8 more)

### Community 55 - "webhooks/telegram.ts"
Cohesion: 0.39
Nodes (7): telegramSecretMatches(), hashLinkToken(), ingestTelegramWebhook(), TelegramIngestResult, telegramWebhookRouter, tell(), TEXT_LINKED()

### Community 56 - "Fase 3: worker, avisos por WhatsApp y respuestas"
Cohesion: 0.22
Nodes (9): Conectar el número real de Meta, paso a paso, Fase 3: worker, avisos por WhatsApp y respuestas, Flujo: planificar, enviar, responder, Limitaciones conocidas, Probar con `FakeProvider` (sin enviar nada), Puerta de salida, Resumen, Trabajos del worker (+1 more)

### Community 57 - "branches/router.ts"
Cohesion: 0.17
Nodes (11): validateQuery(), branchesRouter, branchScope(), branchUpdate, stockMarksRouter, branchInput, branchListQuery, stockLevels (+3 more)

### Community 58 - "domain/inventory.ts"
Cohesion: 0.18
Nodes (14): DecimalLike, actualRatePerDay(), daysRemainingReal(), daysUntilExhausted(), isBelowThreshold(), LedgerEntry, projectDosesByDay(), ProjectionRow (+6 more)

### Community 59 - "label-templates/router.ts"
Cohesion: 0.16
Nodes (15): optionalBranchScope(), findLabelTemplate(), labelTemplatesRouter, requirePermission(), findTemplate(), findTask(), elementBase, labelElement (+7 more)

### Community 60 - "verify-pin.ts"
Cohesion: 0.22
Nodes (14): createPin(), decryptPin(), encryptPin(), generatePin(), generateResetToken(), hashPin(), hashResetToken(), PIN_KEY (+6 more)

### Community 61 - "dose-inventory.test.ts"
Cohesion: 0.22
Nodes (7): Context, createTreatment(), insertDoseLog(), iso(), Role, today, todayOnly

### Community 62 - "adherence.ts"
Cohesion: 0.20
Nodes (6): Agg, EvaluableCycle, requirePermission(), toAggregateRows(), Tx, percentageOrNull()

### Community 63 - "treatments-flow.ts"
Cohesion: 0.22
Nodes (8): resolveScopedBranchIds(), ActivityRow, CATEGORY_ACTIVITY_TYPE, requirePermission(), treatmentFlowCategories, TreatmentsFlowReport, treatmentsFlowRouter, Tx

### Community 64 - "no-response.ts"
Cohesion: 0.13
Nodes (14): resolvePaging(), FailedNotice, requirePermission(), Tx, OverdueCycle, requirePermission(), dateOnly, MAX_RANGE_DAYS (+6 more)

### Community 65 - "tenant.ts"
Cohesion: 0.10
Nodes (31): PermissionSet, cache, getRoleAccess(), RoleAccess, Express, invalidateTenantAccess(), membershipCache, Request (+23 more)

### Community 66 - "followUp.ts"
Cohesion: 0.21
Nodes (14): allowedNext(), pickupHours, settingsFor(), CycleRef, dateOnlyString(), deriveFollowUpState(), followUpPayload(), loadPickupHours() (+6 more)

### Community 67 - "reports-refills-flow-transfers.test.ts"
Cohesion: 0.22
Nodes (6): Context, createPatientWithTreatment(), iso(), Role, today, todayOnly

### Community 68 - "record.ts"
Cohesion: 0.15
Nodes (14): AuditEvent, assertParent(), audit(), conflict(), menuRouter, orderBy, select, menuCreate (+6 more)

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
Nodes (8): ReplyButton, TelegramInboundEvent, TelegramOutbound, TelegramProvider, FakeTelegramProvider, buttonOf(), parseTelegramUpdate(), Update

### Community 75 - "validate.ts"
Cohesion: 0.16
Nodes (10): validateBody(), validateParams(), body, forgotPasswordRouter, boardRouter, isBoardColumn(), settingsRouter, boardColumnParams (+2 more)

### Community 76 - "companies/router.ts"
Cohesion: 0.08
Nodes (28): companyLinks(), normalizeDomain(), companyIdFromLinkToken(), companyLinkToken(), KEY, signature(), availablePin(), companiesRouter (+20 more)

### Community 77 - "doctors/router.ts"
Cohesion: 0.17
Nodes (12): doctorsRouter, findDoctorOrThrow(), doctorCreate, doctorFields, doctorListQuery, doctorMedicalCenterInput, doctorMedicalCenterParams, doctorMedicalCenterPatch (+4 more)

### Community 78 - "saved-views/router.ts"
Cohesion: 0.27
Nodes (10): family(), handleUniqueName(), requireRead(), requireWrite(), savedViewsRouter, savedViewCreate, savedViewEntity, savedViewParams (+2 more)

### Community 79 - "medical-specialties/router.ts"
Cohesion: 0.23
Nodes (8): idMatchWhere(), numericIdMatches(), medicalSpecialtiesRouter, specialtyCreate, specialtyFields, specialtyListQuery, specialtyParams, specialtyPatch

### Community 80 - "telegram-provider.test.ts"
Cohesion: 0.19
Nodes (9): MessagingError, call(), Fetch, telegramApi, fake, getTelegramSetup(), live, TelegramSetup (+1 more)

### Community 82 - "ref_node_crypto"
Cohesion: 0.21
Nodes (6): encryptSecret(), keyFrom(), WhatsAppCloudProvider, body(), message, provider()

### Community 83 - "seed.ts"
Cohesion: 0.24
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
Cohesion: 0.12
Nodes (26): puede(), ApiError, invalidateRoleAccess(), requirePermission(), requirePermission(), requirePermission(), requirePermission(), requirePermission() (+18 more)

### Community 88 - "archiveCycles.ts"
Cohesion: 0.24
Nodes (11): archiveBatch(), archiveCycles(), ArchiveCyclesSummary, ARCHIVED_STAGE_NAMES, archivedStageWhere(), CHILD_TABLES, columnCache, copyToHistory() (+3 more)

### Community 89 - "health-conditions/router.ts"
Cohesion: 0.29
Nodes (6): healthConditionsRouter, conditionCreate, conditionFields, conditionListQuery, conditionParams, conditionPatch

### Community 90 - "reports/router.ts"
Cohesion: 0.25
Nodes (7): adherenceRouter, reportsExportRouter, noResponseRouter, overdueRouter, refillsRouter, reportsRouter, reportsTransfersRouter

### Community 91 - "variables.ts"
Cohesion: 0.24
Nodes (11): anchorTime(), formatAddress(), formatDate(), frequencyColumns(), isEvenlySpacedDaily(), LabelValues, resolveLabelValues(), ScheduleLike (+3 more)

### Community 93 - "patient-access.ts"
Cohesion: 0.38
Nodes (6): canAccessBranch(), findAccessiblePatient(), PatientTenant, patientWhere(), findCycle(), resolveLinks()

### Community 94 - "cycleFollowUp.ts"
Cohesion: 0.21
Nodes (10): canFollowUp(), followUpChannels, FollowUpField, FollowUpState, followUpStates, FollowUpValues, isClosingState(), missingFields() (+2 more)

### Community 97 - "medicalCenter.ts"
Cohesion: 0.21
Nodes (8): medicalCentersRouter, medicalCenterAddressDetails, medicalCenterCreate, medicalCenterFields, medicalCenterListQuery, medicalCenterParams, medicalCenterPatch, medicalCenterTypes

### Community 99 - "seed-test.ts"
Cohesion: 0.39
Nodes (7): cookieHeader(), getOrCreateUser(), seedOrganization(), dotenv, replaceMenu(), seedOrganization(), ensureOrganizationMaster()

### Community 100 - "seed-perf.ts"
Cohesion: 0.29
Nodes (4): statuses, today, todayOnly, TOTAL

### Community 101 - "branch-scope.ts"
Cohesion: 0.43
Nodes (5): accessibleBranchIds(), TenantScope, paginate(), historyData(), Tenant

### Community 103 - "transfers.ts"
Cohesion: 0.33
Nodes (5): requirePermission(), TransferRow, TransfersReport, Tx, parseBranchIds()

### Community 104 - "telegramScenario"
Cohesion: 0.60
Nodes (5): botToken(), chatId(), messageUpdate(), telegramScenario(), unique()

### Community 106 - "pipelines/router.ts"
Cohesion: 0.21
Nodes (13): branchScope(), loadCycleCard(), moveCycleTx(), assertNotCancelled(), isInCancelledStage(), stageNameFor(), Tx, defaultStageOf() (+5 more)

## Knowledge Gaps
- **9 isolated node(s):** `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)`, `Prescription Flag`, `DB Guard (tests/db-guard.ts)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 892 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withTenant()` connect `withTenant` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `record`, `record`, `Patient Management API`, `imports/router.ts`, `transfers.test.ts`, `dashboard/router.ts`, `app.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `processInbound.ts`, `dose-units/router.ts`, `sendNotice.ts`, `withTenant`, `bench-board.ts`, `index.ts`, `verify-pin.ts`, `exports/router.ts`, `phase13.test.ts`, `treatments-phase12.test.ts`, `webhooks/telegram.ts`, `branches/router.ts`, `label-templates/router.ts`, `dose-inventory.test.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `record.ts`, `validate.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `seed.ts`, `reports.test.ts`, `ApiError`, `archiveCycles.ts`, `health-conditions/router.ts`, `medicalCenter.ts`, `seed-test.ts`, `seed-perf.ts`, `branch-scope.ts`, `transfers.ts`, `telegramScenario`, `pipelines/router.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `CSV Patient Import`, `Message Templates (wa.me links)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cycleTransitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12105263157894737 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `OpenAPI Schema Definitions`, `treatments/router.ts`, `pagingFields`, `board/service.ts`, `record`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `app.ts`, `treatment.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `dose-units/router.ts`, `verify-pin.ts`, `exports/router.ts`, `package.json`, `branches/router.ts`, `label-templates/router.ts`, `verify-pin.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `record.ts`, `validate.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `delivery.ts`, `ApiError`, `health-conditions/router.ts`, `me.ts`, `medicalCenter.ts`, `branch-scope.ts`, `transfers.ts`, `external-purchase.ts`, `schemas/settings.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `prisma.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06516290726817042 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `prisma.ts`, `treatments/router.ts`, `board/service.ts`, `record`, `Patient Management API`, `Runtime Dependencies`, `imports/router.ts`, `dashboard/router.ts`, `app.ts`, `message-templates/router.ts`, `refills.ts`, `cycles/router.ts`, `messaging/router.ts`, `reports/export.ts`, `medications/router.ts`, `tasks/router.ts`, `processInbound.ts`, `sendNotice.ts`, `sendNotice.ts`, `withTenant`, `exports/router.ts`, `phase13.test.ts`, `package.json`, `branches/router.ts`, `label-templates/router.ts`, `adherence.ts`, `treatments-flow.ts`, `no-response.ts`, `tenant.ts`, `followUp.ts`, `record.ts`, `companies/router.ts`, `doctors/router.ts`, `saved-views/router.ts`, `medical-specialties/router.ts`, `seed.ts`, `ApiError`, `archiveCycles.ts`, `health-conditions/router.ts`, `variables.ts`, `patient-access.ts`, `medicalCenter.ts`, `seed-perf.ts`, `branch-scope.ts`, `transfers.ts`, `pipelines/router.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `OpenAPI Schema Definitions` be split into smaller, more focused modules?**
  _Cohesion score 0.010526315789473684 - nodes in this community are weakly interconnected._