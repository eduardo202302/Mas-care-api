import { Router } from 'express';
import ExcelJS from 'exceljs';
import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { puede } from '../../domain/permissions.js';
import { accessibleBranchIds } from '../../infra/branch-scope.js';
import { ApiError } from '../../infra/errors.js';
import { patientWhere } from '../../infra/patient-access.js';
import { withTenant } from '../../infra/prisma.js';
import { accentInsensitiveIds, idIn } from '../../lib/search.js';
import { resolveTenant } from '../../infra/tenant.js';
import { validateBody, validateParams } from '../../infra/validate.js';
import { exportInput, exportParams, type ExportEntity } from '../../schemas/export.js';
import { record } from '../audit/record.js';
import { loadDefs } from '../custom-properties/service.js';
import { exportRateLimit, MAX_EXPORT_ROWS } from '../reports/export.js';

export const exportsRouter = Router();
exportsRouter.use(resolveTenant);

type Cell = string | number | boolean | null;
type Def<R> = Record<string, { header: string; value: (row: R) => Cell }>;

const date = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);
const num = (value: { toString(): string } | null) => (value === null ? null : Number(value.toString()));
const addressField = (details: unknown, key: string): string | null => {
  const value = (details as Record<string, unknown> | null)?.[key];
  return typeof value === 'string' ? value : null;
};

type PatientRow = Prisma.PatientGetPayload<{ include: { primaryBranch: { select: { name: true } }; responsibleUser: { select: { name: true } } } }>;
const patientColumns: Def<PatientRow> = {
  numericId: { header: 'ID', value: (r) => r.numericId.toString() },
  fullName: { header: 'Nombre', value: (r) => r.fullName },
  documentId: { header: 'Documento', value: (r) => r.documentId },
  birthDate: { header: 'Fecha de nacimiento', value: (r) => date(r.birthDate) },
  phone: { header: 'Teléfono', value: (r) => r.phone },
  email: { header: 'Correo', value: (r) => r.email },
  address: { header: 'Dirección', value: (r) => addressField(r.addressDetails, 'address') },
  region: { header: 'Región', value: (r) => addressField(r.addressDetails, 'region') },
  city: { header: 'Ciudad', value: (r) => addressField(r.addressDetails, 'city') },
  sector: { header: 'Sector', value: (r) => addressField(r.addressDetails, 'sector') },
  preferredChannel: { header: 'Canal preferido', value: (r) => r.preferredChannel },
  reminderConsent: { header: 'Consentimiento de recordatorios', value: (r) => r.reminderConsent },
  primaryBranchId: { header: 'ID sucursal', value: (r) => r.primaryBranchId },
  primaryBranchName: { header: 'Sucursal', value: (r) => r.primaryBranch.name },
  responsibleUserId: { header: 'ID responsable', value: (r) => r.responsibleUserId },
  responsibleUserName: { header: 'Responsable', value: (r) => r.responsibleUser?.name ?? null },
  createdAt: { header: 'Creado', value: (r) => r.createdAt.toISOString() },
};

type MedicationRow = Prisma.MedicationGetPayload<object>;
const medicationColumns: Def<MedicationRow> = {
  numericId: { header: 'ID', value: (r) => r.numericId.toString() },
  brandName: { header: 'Marca', value: (r) => r.brandName },
  genericName: { header: 'Genérico', value: (r) => r.genericName },
  activeIngredient: { header: 'Principio activo', value: (r) => r.activeIngredient },
  presentation: { header: 'Presentación', value: (r) => r.presentation },
  doseUnit: { header: 'Unidad de dosis', value: (r) => r.doseUnit },
  unitsPerPackage: { header: 'Unidades por envase', value: (r) => num(r.unitsPerPackage) },
  createdAt: { header: 'Creado', value: (r) => r.createdAt.toISOString() },
};

type CycleRow = Prisma.RefillCycleGetPayload<{
  include: {
    branch: { select: { name: true } };
    treatment: { include: { patient: { select: { fullName: true } }; medication: { select: { genericName: true; brandName: true; presentation: true } }; responsibleUser: { select: { name: true } } } };
  };
}>;
const cycleColumns: Def<CycleRow> = {
  numericId: { header: 'ID ciclo', value: (r) => r.numericId.toString() },
  status: { header: 'Estado', value: (r) => r.status },
  expectedOn: { header: 'Fecha prevista', value: (r) => date(r.expectedOn) },
  expectedQuantity: { header: 'Cantidad prevista', value: (r) => num(r.expectedQuantity) },
  coverageEndOn: { header: 'Fin de cobertura', value: (r) => date(r.treatment.coverageEndOn) },
  treatmentId: { header: 'ID tratamiento', value: (r) => r.treatmentId },
  patientId: { header: 'ID paciente', value: (r) => r.treatment.patientId },
  patientName: { header: 'Paciente', value: (r) => r.treatment.patient.fullName },
  medicationId: { header: 'ID medicamento', value: (r) => r.treatment.medicationId },
  medicationName: { header: 'Medicamento', value: (r) => r.treatment.medication.genericName ?? r.treatment.medication.brandName ?? r.treatment.medication.presentation },
  branchId: { header: 'ID sucursal', value: (r) => r.branchId },
  branchName: { header: 'Sucursal', value: (r) => r.branch.name },
  responsibleUserId: { header: 'ID responsable', value: (r) => r.treatment.responsibleUserId },
  responsibleUserName: { header: 'Responsable', value: (r) => r.treatment.responsibleUser?.name ?? null },
  createdAt: { header: 'Creado', value: (r) => r.createdAt.toISOString() },
};

type TreatmentRow = Prisma.TreatmentGetPayload<{
  include: {
    branch: { select: { name: true } };
    patient: { select: { fullName: true } };
    medication: { select: { genericName: true; brandName: true; presentation: true } };
    responsibleUser: { select: { name: true } };
    prescriberDoctor: { select: { firstName: true; lastName: true } };
  };
}>;
const treatmentColumns: Def<TreatmentRow> = {
  numericId: { header: 'ID', value: (r) => r.numericId.toString() },
  branchName: { header: 'Sucursal', value: (r) => r.branch.name },
  status: { header: 'Estado', value: (r) => r.status },
  patientName: { header: 'Paciente', value: (r) => r.patient.fullName },
  medicationName: { header: 'Medicamento', value: (r) => r.medication.brandName ?? r.medication.genericName ?? r.medication.presentation },
  presentation: { header: 'Presentación', value: (r) => r.medication.presentation },
  dosePerIntake: { header: 'Dosis por toma', value: (r) => num(r.dosePerIntake) },
  intakesPerDay: { header: 'Tomas por día', value: (r) => num(r.intakesPerDay) },
  doctorName: { header: 'Doctor', value: (r) => (r.prescriberDoctor ? `${r.prescriberDoctor.firstName} ${r.prescriberDoctor.lastName}`.trim() : r.prescriberName) },
  startDate: { header: 'Fecha de inicio', value: (r) => date(r.startDate) },
  endDate: { header: 'Fecha de fin', value: (r) => date(r.endDate) },
  lastDeliveryOn: { header: 'Última entrega', value: (r) => date(r.lastDeliveryOn) },
  coverageEndOn: { header: 'Fin de cobertura', value: (r) => date(r.coverageEndOn) },
  prescriptionExpiresOn: { header: 'Vigencia de la receta', value: (r) => date(r.prescriptionExpiresOn) },
  responsibleUserName: { header: 'Responsable', value: (r) => r.responsibleUser?.name ?? null },
  notes: { header: 'Notas', value: (r) => r.notes },
  createdAt: { header: 'Creado', value: (r) => r.createdAt.toISOString() },
};

const catalogs = { patients: patientColumns, medications: medicationColumns, cycles: cycleColumns, treatments: treatmentColumns } as unknown as Record<ExportEntity, Def<unknown>>;

// Organization-defined properties are offered as extra columns keyed `custom:<key>`: patient properties on
// the patients export, treatment properties on the cycles export (a cycle belongs to one treatment).
const customOwner = { patients: { entity: 'patient', read: (r: unknown) => (r as PatientRow).customValues }, cycles: { entity: 'treatment', read: (r: unknown) => (r as CycleRow).treatment.customValues }, treatments: { entity: 'treatment', read: (r: unknown) => (r as TreatmentRow).customValues } } as const;

async function catalogFor(entity: ExportEntity, tx: Prisma.TransactionClient): Promise<Def<unknown>> {
  const owner = entity === 'medications' ? null : customOwner[entity];
  if (!owner) return catalogs[entity];
  const extra: Def<unknown> = {};
  for (const def of await loadDefs(tx, owner.entity)) {
    extra[`custom:${def.key}`] = {
      header: def.label,
      value: (row) => {
        const value = (owner.read(row) as Record<string, unknown> | null)?.[def.key];
        if (value === undefined || value === null) return null;
        return Array.isArray(value) ? value.join('; ') : (value as Cell);
      },
    };
  }
  return { ...catalogs[entity], ...extra };
}

/** Column keys the UI can offer; also what `columns` is validated against. */
exportsRouter.get('/:entity/columns', validateParams(exportParams), async (req, res) => {
  const tenant = req.tenant!;
  if (!puede(tenant.permissions, 'export:csv')) throw new ApiError(403, 'FORBIDDEN', 'export:csv permission required');
  const { entity } = res.locals.validatedParams as z.infer<typeof exportParams>;
  const catalog = await withTenant(tenant.organizationId, (tx) => catalogFor(entity, tx));
  res.json({ columns: Object.entries(catalog).map(([key, { header }]) => ({ key, header })) });
});

// Spreadsheet apps run text starting with these characters as formulas.
const safe = (value: Cell): Cell => (typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : value);
const csvCell = (value: Cell) => {
  if (value === null) return '';
  const str = String(safe(value));
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

async function loadRows(entity: ExportEntity, tenant: NonNullable<Express.Request['tenant']>, input: z.infer<typeof exportInput>, tx: Prisma.TransactionClient): Promise<unknown[]> {
  const take = MAX_EXPORT_ROWS + 1;
  if (entity === 'medications') {
    const textIds = input.q ? await accentInsensitiveIds(tx, 'medications', ['brand_name', 'generic_name', 'presentation'], input.q) : [];
    return tx.medication.findMany({
      where: {
        ...(input.archived === 'all' ? {} : { archivedAt: input.archived === 'true' ? { not: null } : null }),
        ...(input.q ? idIn(textIds) : {}),
      },
      orderBy: [{ genericName: 'asc' }, { id: 'asc' }],
      take,
    });
  }
  if (entity === 'patients') {
    const textIds = input.q ? await accentInsensitiveIds(tx, 'patients', ['full_name', 'document_id'], input.q) : [];
    const where = await patientWhere(tx, tenant, {
      ...(input.archived === 'all' ? {} : { archivedAt: input.archived === 'true' ? { not: null } : null }),
      ...(input.branchId ? { primaryBranchId: input.branchId } : {}),
      ...(input.q ? { OR: [
        idIn(textIds),
        { phone: { contains: input.q } },
      ] } : {}),
    });
    return tx.patient.findMany({
      where,
      include: { primaryBranch: { select: { name: true } }, responsibleUser: { select: { name: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take,
    });
  }
  const scope = await accessibleBranchIds(tx, tenant);
  if (entity === 'treatments') {
    const treatmentStatus = input.status === 'active' || input.status === 'paused' || input.status === 'finished' ? input.status : undefined;
    const textMatch = input.q
      ? {
        treatmentIds: await accentInsensitiveIds(tx, 'treatments', ['name'], input.q),
        patientIds: await accentInsensitiveIds(tx, 'patients', ['full_name'], input.q),
        medicationIds: await accentInsensitiveIds(tx, 'medications', ['brand_name', 'generic_name', 'active_ingredient'], input.q),
      }
      : null;
    return tx.treatment.findMany({
      where: {
        AND: [
          scope === null ? {} : { branchId: { in: scope } },
          input.branchId ? { branchId: input.branchId } : {},
          treatmentStatus ? { status: treatmentStatus } : {},
          textMatch ? { OR: [
            { id: { in: textMatch.treatmentIds } },
            { patientId: { in: textMatch.patientIds } },
            { medicationId: { in: textMatch.medicationIds } },
          ] } : {},
        ],
      },
      include: {
        branch: { select: { name: true } },
        patient: { select: { fullName: true } },
        medication: { select: { genericName: true, brandName: true, presentation: true } },
        responsibleUser: { select: { name: true } },
        prescriberDoctor: { select: { firstName: true, lastName: true } },
      },
      orderBy: [{ branchId: 'asc' }, { createdAt: 'desc' }, { id: 'desc' }],
      take,
    });
  }
  const cycleStatus = input.status && !['active', 'paused', 'finished'].includes(input.status) ? input.status : undefined;
  return tx.refillCycle.findMany({
    where: {
      AND: [
        scope === null ? {} : { branchId: { in: scope } },
        input.branchId ? { branchId: input.branchId } : {},
        cycleStatus ? { status: cycleStatus as Exclude<NonNullable<typeof input.status>, 'active' | 'paused' | 'finished'> } : {},
      ],
    },
    include: {
      branch: { select: { name: true } },
      treatment: { include: { patient: { select: { fullName: true } }, medication: { select: { genericName: true, brandName: true, presentation: true } }, responsibleUser: { select: { name: true } } } },
    },
    orderBy: [{ expectedOn: 'asc' }, { id: 'asc' }],
    take,
  });
}

exportsRouter.post('/:entity', exportRateLimit, validateParams(exportParams), validateBody(exportInput), async (req, res) => {
  const tenant = req.tenant!;
  if (!puede(tenant.permissions, 'export:csv')) throw new ApiError(403, 'FORBIDDEN', 'export:csv permission required');
  const { entity } = res.locals.validatedParams as z.infer<typeof exportParams>;
  const input = req.body as z.infer<typeof exportInput>;
  const { rows, columns, company, branchLabel } = await withTenant(tenant.organizationId, async (tx) => {
    const catalog = await catalogFor(entity, tx);
    const unknown = input.columns.filter((key) => !(key in catalog));
    if (unknown.length) throw new ApiError(400, 'INVALID_COLUMNS', `Columnas desconocidas: ${unknown.join(', ')}`);
    const columns = input.columns.map((key) => catalog[key]!);
    const found = await loadRows(entity, tenant, input, tx);
    if (found.length > MAX_EXPORT_ROWS) {
      throw new ApiError(413, 'EXPORT_TOO_LARGE', `La exportación supera el límite de ${MAX_EXPORT_ROWS} filas. Aplica filtros.`);
    }
    // Audit holds who/when/how many only - never row contents.
    await record(tx, {
      organizationId: tenant.organizationId,
      actorId: tenant.userId,
      action: 'export.create',
      metadata: { entity, format: input.format, rows: found.length, columns: input.columns },
    });
    // El Excel de tratamientos lleva compañía y sucursal arriba, igual que la impresión.
    let company = '';
    let branchLabel = '';
    if (entity === 'treatments') {
      company = (await tx.organization.findUnique({ where: { id: tenant.organizationId }, select: { name: true } }))?.name ?? '';
      branchLabel = input.branchId
        ? (await tx.branch.findFirst({ where: { id: input.branchId }, select: { name: true } }))?.name ?? ''
        : 'Todas las Sucursales';
    }
    return { rows: found, columns, company, branchLabel };
  });

  const table = rows.map((row) => columns.map((col) => safe(col.value(row))));
  res.setHeader('X-Export-Row-Count', String(rows.length));
  res.setHeader('X-Contains-Patient-Data', 'true');
  if (input.format === 'csv') {
    const lines = [columns.map((c) => csvCell(c.header)), ...rows.map((row) => columns.map((c) => csvCell(c.value(row))))];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${entity}.csv"`);
    res.send(`\uFEFF${lines.map((l) => l.join(',')).join('\r\n')}`);
    return;
  }
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(entity);
  if (entity === 'treatments') {
    sheet.addRow([company]).font = { bold: true, size: 13 };
    sheet.addRow([`Sucursal: ${branchLabel}`]);
    sheet.addRow(['Tratamientos']).font = { bold: true };
    sheet.addRow([]);
  }
  const headerRow = sheet.addRow(columns.map((c) => c.header));
  if (entity === 'treatments') headerRow.font = { bold: true };
  table.forEach((row) => sheet.addRow(row));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${entity}.xlsx"`);
  res.send(Buffer.from(await workbook.xlsx.writeBuffer()));
});
