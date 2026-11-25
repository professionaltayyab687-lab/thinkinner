/**
 * Minimal stand-in for the user-scoped Supabase client: enough of the query builder for the
 * repositories under test. Each table returns the configured result; tables without one return
 * PostgREST's "no rows" error, which is what RLS hiding a row looks like.
 */
export type QueryResult = { data: unknown; error: { code: string; message: string } | null };

export type FakeDb = {
  from: (table: string) => unknown;
  /** Rows passed to `.update()`, per table, in call order. */
  updates: { table: string; values: unknown }[];
  /** Filters passed to `.eq()`, per table, in call order. */
  filters: { table: string; column: string; value: unknown }[];
};

const NO_ROWS: QueryResult = {
  data: null,
  error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
};

export function createFakeDb(results: Record<string, QueryResult>): FakeDb {
  const updates: FakeDb['updates'] = [];
  const filters: FakeDb['filters'] = [];

  function from(table: string) {
    const result = (): Promise<QueryResult> => Promise.resolve(results[table] ?? NO_ROWS);
    const builder = {
      select: () => builder,
      update: (values: unknown) => {
        updates.push({ table, values });
        return builder;
      },
      // `.eq()` is awaited directly (lists) or followed by more calls, so it returns both.
      eq: (column: string, value: unknown) => {
        filters.push({ table, column, value });
        return Object.assign(result(), builder);
      },
      single: result,
    };
    return builder;
  }

  return { from, updates, filters };
}
