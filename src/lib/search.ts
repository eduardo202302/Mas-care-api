import { Prisma } from '@prisma/client';

/**
 * Accent-insensitive + case-insensitive text search without the Postgres
 * `unaccent` extension: both the stored value and the search text are folded
 * (lowercased, accents removed) and compared with LIKE. The DB side uses the
 * built-in translate().
 */

/** Real DB table -> searchable columns (the @@map / @map names of prisma/schema.prisma). */
const SEARCHABLE = {
  patients: ['full_name', 'document_id'],
  doctors: ['first_name', 'last_name', 'license_number'],
  medications: [
    'brand_name',
    'generic_name',
    'active_ingredient',
    'presentation',
  ],
  medical_centers: ['name', 'rnc'],
  medical_specialties: ['name'],
  health_conditions: ['name'],
  treatments: ['name'],
  user: ['name', 'email', 'username'],
  organization: ['name', 'email', 'domain'],
} as const;

export type SearchTable = keyof typeof SEARCHABLE;
export type SearchColumn<T extends SearchTable> =
  (typeof SEARCHABLE)[T][number];

// Accented letter -> plain letter. Upper-case variants are listed too so the
// result does not depend on lower() handling non-ASCII under the DB collation.
const ACCENT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['áàäâãå', 'a'],
  ['éèëê', 'e'],
  ['íìïî', 'i'],
  ['óòöôõ', 'o'],
  ['úùüû', 'u'],
  ['ñ', 'n'],
  ['ç', 'c'],
];
const build = (transform: (value: string) => string) => {
  let from = '';
  let to = '';
  for (const [chars, plain] of ACCENT_PAIRS) {
    for (const char of chars) {
      from += transform(char);
      to += transform(plain);
    }
  }
  return { from, to };
};
const lowerPairs = build((value) => value);
const upperPairs = build((value) => value.toUpperCase());
const TRANSLATE_FROM = lowerPairs.from + upperPairs.from;
const TRANSLATE_TO = lowerPairs.to + upperPairs.to;

/** Lowercase, strip diacritics and trim: "  José Ñandú " -> "jose nandu". */
export function foldText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Escapes LIKE wildcards (`\`, `%`, `_`) so the text is matched literally (use with ESCAPE '\'). */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Pattern bound as the LIKE parameter. */
export function likePattern(q: string): string {
  return `%${escapeLike(foldText(q))}%`;
}

type RawClient = Pick<Prisma.TransactionClient, '$queryRaw'>;

/**
 * Ids of the rows of `table` whose any of `columns` contains `q`, ignoring case and accents.
 * Table/column identifiers come only from the hard-coded whitelist above; `q` is a bound parameter.
 * Pass the same `tx` as the rest of the request so RLS applies. Returns [] for an empty `q`.
 */
export async function accentInsensitiveIds<T extends SearchTable>(
  tx: RawClient,
  table: T,
  columns: ReadonlyArray<SearchColumn<T>>,
  q: string,
): Promise<string[]> {
  if (!foldText(q)) return [];
  const allowed: readonly string[] = SEARCHABLE[table] ?? [];
  if (!columns.length || !columns.every((column) => allowed.includes(column))) {
    throw new Error(`Invalid search columns for table ${String(table)}`);
  }
  const pattern = likePattern(q);
  const conditions = columns.map(
    (column) =>
      Prisma.sql`translate(lower(COALESCE(${Prisma.raw(`"${table}"."${column}"`)}::text, '')), ${Prisma.raw(`'${TRANSLATE_FROM}'`)}, ${Prisma.raw(`'${TRANSLATE_TO}'`)}) LIKE ${pattern} ESCAPE '\\'`,
  );
  const rows = await tx.$queryRaw<{ id: string }[]>(
    Prisma.sql`SELECT ${Prisma.raw(`"${table}"."id"`)} AS id FROM ${Prisma.raw(`"${table}"`)} WHERE ${Prisma.join(conditions, ' OR ')}`,
  );
  return rows.map((row) => row.id);
}

const NUMERIC_TABLES = [
  'patients',
  'doctors',
  'medications',
  'medical_centers',
  'medical_specialties',
  'health_conditions',
  'treatments',
  'user',
  'organization',
] as const;
export type NumericTable = (typeof NUMERIC_TABLES)[number];

/**
 * Search by numeric_id when `q` is only digits: rows whose numeric_id contains the typed digits.
 * If one row's numeric_id equals the typed number exactly, only that row is returned (`exact`).
 * Returns null when `q` is not a plain number. Table name comes only from the whitelist above.
 */
export async function numericIdMatches(
  tx: RawClient,
  table: NumericTable,
  q: string,
): Promise<{ ids: string[]; exact: boolean } | null> {
  const digits = q.trim();
  if (!/^\d{1,18}$/.test(digits) || !NUMERIC_TABLES.includes(table)) return null;
  const rows = await tx.$queryRaw<{ id: string; numeric_id: string }[]>(
    Prisma.sql`SELECT ${Prisma.raw(`"${table}"."id"`)} AS id, ${Prisma.raw(`"${table}"."numeric_id"`)}::text AS numeric_id FROM ${Prisma.raw(`"${table}"`)} WHERE ${Prisma.raw(`"${table}"."numeric_id"`)}::text LIKE ${`%${digits}%`}`,
  );
  const exact = rows.find((row) => row.numeric_id === String(BigInt(digits)));
  if (exact) return { ids: [exact.id], exact: true };
  return { ids: rows.map((row) => row.id), exact: false };
}

/** Prisma condition: the text matches plus the numeric-id matches (only the exact row when a full id is typed). */
export async function idMatchWhere(
  tx: RawClient,
  table: NumericTable,
  textIds: string[],
  q: string,
) {
  const numeric = await numericIdMatches(tx, table, q);
  if (numeric?.exact) return { id: { in: numeric.ids } };
  return {
    OR: [{ id: { in: textIds } }, ...(numeric ? [{ id: { in: numeric.ids } }] : [])],
  };
}

/** Prisma condition for "id is one of the matches" (`{ id: { in: ids } }`). */
export const idIn = (ids: string[]) => ({ id: { in: ids } });
