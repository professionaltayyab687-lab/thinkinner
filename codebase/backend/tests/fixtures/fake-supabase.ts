/**
 * Minimal stand-in for the user-scoped Supabase client: enough of the query builder for the
 * repositories under test. Each table returns the configured result; tables without one return
 * PostgREST's "no rows" error, which is what RLS hiding a row looks like.
 *
 * A result can also be a function of the operation (`select`, `insert`, `update`, `upsert`,
 * `delete`), for tables that are read and written in the same request.
 */
export type QueryResult = { data: unknown; error: { code: string; message: string } | null };

export type QueryOperation = 'select' | 'insert' | 'update' | 'upsert' | 'delete';

export type TableResult = QueryResult | ((operation: QueryOperation) => QueryResult);

export type FakeDb = {
  from: (table: string) => unknown;
  /** Rows passed to `.update()`, per table, in call order. */
  updates: { table: string; values: unknown }[];
  /** Rows passed to `.insert()` or `.upsert()`, per table, in call order. */
  inserts: { table: string; values: unknown }[];
  /** Tables `.delete()` was called on, in call order. */
  deletes: string[];
  /** Filters passed to `.eq()`, per table, in call order. */
  filters: { table: string; column: string; value: unknown }[];
};

const NO_ROWS: QueryResult = {
  data: null,
  error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
};

export function createFakeDb(results: Record<string, TableResult>): FakeDb {
  const updates: FakeDb['updates'] = [];
  const inserts: FakeDb['inserts'] = [];
  const deletes: FakeDb['deletes'] = [];
  const filters: FakeDb['filters'] = [];

  function from(table: string) {
    let operation: QueryOperation = 'select';
    const resolve = (): QueryResult => {
      const configured = results[table];
      if (configured === undefined) return NO_ROWS;
      return typeof configured === 'function' ? configured(operation) : configured;
    };
    const result = (): Promise<QueryResult> => Promise.resolve(resolve());
    const maybeSingle = (): Promise<QueryResult> => {
      const value = resolve();
      return Promise.resolve(value.error?.code === 'PGRST116' ? { data: null, error: null } : value);
    };
    // Filters and modifiers are awaited directly (lists) or followed by more calls, so they
    // return both a promise and the builder.
    const chain = () => Object.assign(result(), builder);
    const builder: Record<string, (...args: unknown[]) => unknown> = {
      select: chain,
      insert: (values: unknown) => {
        operation = 'insert';
        inserts.push({ table, values });
        return chain();
      },
      upsert: (values: unknown) => {
        operation = 'upsert';
        inserts.push({ table, values });
        return chain();
      },
      update: (values: unknown) => {
        operation = 'update';
        updates.push({ table, values });
        return builder;
      },
      delete: () => {
        operation = 'delete';
        deletes.push(table);
        return builder;
      },
      eq: (column: unknown, value: unknown) => {
        filters.push({ table, column: String(column), value });
        return chain();
      },
      is: chain,
      in: chain,
      contains: chain,
      neq: chain,
      ilike: chain,
      not: chain,
      lt: chain,
      lte: chain,
      gt: chain,
      gte: chain,
      or: chain,
      order: chain,
      limit: chain,
      single: result,
      maybeSingle,
    };
    return builder;
  }

  return { from, updates, inserts, deletes, filters };
}
