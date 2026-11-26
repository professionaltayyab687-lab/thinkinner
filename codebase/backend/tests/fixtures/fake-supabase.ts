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
    // Filters and modifiers are awaited directly (lists) or followed by more calls, so they
    // return both a promise and the builder.
    const chain = () => Object.assign(result(), builder);
    const builder: Record<string, (...args: unknown[]) => unknown> = {
      select: () => builder,
      insert: () => builder,
      update: (values: unknown) => {
        updates.push({ table, values });
        return builder;
      },
      eq: (column: unknown, value: unknown) => {
        filters.push({ table, column: String(column), value });
        return chain();
      },
      not: chain,
      lt: chain,
      lte: chain,
      gt: chain,
      gte: chain,
      or: chain,
      order: chain,
      limit: chain,
      single: result,
    };
    return builder;
  }

  return { from, updates, filters };
}
