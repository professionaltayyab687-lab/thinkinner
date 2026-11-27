import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConsentRecord, ConsentVersion } from '../../src/modules/consent/consent.types.js';
import type { RequestContext } from '../../src/shared/types/request-context.js';

const repo = vi.hoisted(() => ({
  listPublishedVersions: vi.fn(),
  listOwnRecords: vi.fn(),
  insertRecord: vi.fn(),
  setSavePrivateEntries: vi.fn(),
}));

vi.mock('../../src/modules/consent/consent.repository.js', () => repo);

const { getOwnConsents, listLatestVersions, listMissingRequiredConsents, recordConsent } =
  await import('../../src/modules/consent/consent.service.js');

const USER_ID = '6f1c2a4e-8b1d-4c3e-9a2f-1b2c3d4e5f60';
// The service only passes `db` through to the (mocked) repository.
const ctx = { userId: USER_ID, roles: ['consumer'], db: {} } as unknown as RequestContext;

function version(key: ConsentVersion['key'], v: number, required = true): ConsentVersion {
  return {
    key,
    version: v,
    title: key,
    summary: 'S',
    documentPath: `/legal/${key}`,
    required,
    publishedAt: '2026-11-26T10:00:00.000Z',
  };
}

function record(key: ConsentRecord['key'], v: number, granted: boolean, at: string): ConsentRecord {
  return { id: `${key}-${v}-${at}`, key, version: v, granted, createdAt: at };
}

beforeEach(() => {
  vi.resetAllMocks();
  // Newest version first within each key, as the repository returns them.
  repo.listPublishedVersions.mockResolvedValue([
    version('privacy', 2),
    version('privacy', 1),
    version('private_entries_storage', 1, false),
    version('terms', 1),
  ]);
  repo.listOwnRecords.mockResolvedValue([]);
  repo.insertRecord.mockImplementation((_db: unknown, _userId: string, d: ConsentRecord) =>
    Promise.resolve(record(d.key, d.version, d.granted, '2026-11-27T10:00:00.000Z')),
  );
  repo.setSavePrivateEntries.mockResolvedValue(undefined);
});

describe('listLatestVersions', () => {
  it('keeps only the latest version of each key', async () => {
    const latest = await listLatestVersions(ctx);

    expect(latest.map((v) => [v.key, v.version])).toEqual([
      ['privacy', 2],
      ['private_entries_storage', 1],
      ['terms', 1],
    ]);
  });
});

describe('listMissingRequiredConsents', () => {
  it('lists every required key when nothing is recorded', async () => {
    expect(await listMissingRequiredConsents(ctx)).toEqual(['privacy', 'terms']);
  });

  it('asks again for a document accepted only in an older version', async () => {
    repo.listOwnRecords.mockResolvedValue([
      record('terms', 1, true, '2026-11-26T10:00:00.000Z'),
      record('privacy', 1, true, '2026-11-26T10:00:00.000Z'),
    ]);

    expect(await listMissingRequiredConsents(ctx)).toEqual(['privacy']);
  });

  it('uses the newest record, so a withdrawal counts as missing', async () => {
    repo.listOwnRecords.mockResolvedValue([
      record('terms', 1, false, '2026-11-27T10:00:00.000Z'),
      record('privacy', 2, true, '2026-11-26T11:00:00.000Z'),
      record('terms', 1, true, '2026-11-26T10:00:00.000Z'),
    ]);

    expect(await listMissingRequiredConsents(ctx)).toEqual(['terms']);
  });

  it('never lists optional consents', async () => {
    repo.listOwnRecords.mockResolvedValue([
      record('privacy', 2, true, '2026-11-26T10:00:00.000Z'),
      record('terms', 1, true, '2026-11-26T10:00:00.000Z'),
    ]);

    expect(await listMissingRequiredConsents(ctx)).toEqual([]);
  });
});

describe('getOwnConsents', () => {
  it('marks a key current only when the latest version is granted', async () => {
    const history = [
      record('privacy', 1, true, '2026-11-26T10:00:00.000Z'),
      record('terms', 1, true, '2026-11-26T10:00:00.000Z'),
    ];
    repo.listOwnRecords.mockResolvedValue(history);

    const overview = await getOwnConsents(ctx);

    expect(overview.history).toEqual(history);
    expect(overview.current.find((s) => s.key === 'privacy')).toMatchObject({
      latestVersion: 2,
      recordedVersion: 1,
      granted: true,
      isCurrent: false,
    });
    expect(overview.current.find((s) => s.key === 'terms')?.isCurrent).toBe(true);
    expect(overview.current.find((s) => s.key === 'private_entries_storage')).toMatchObject({
      recordedVersion: null,
      granted: false,
      isCurrent: false,
    });
  });
});

describe('recordConsent', () => {
  it('records the latest version', async () => {
    const result = await recordConsent(ctx, { key: 'privacy', version: 2, granted: true });

    expect(result).toMatchObject({ key: 'privacy', version: 2, granted: true });
    expect(repo.insertRecord).toHaveBeenCalledWith(ctx.db, USER_ID, {
      key: 'privacy',
      version: 2,
      granted: true,
    });
    expect(repo.setSavePrivateEntries).not.toHaveBeenCalled();
  });

  it('rejects an outdated version without writing', async () => {
    await expect(
      recordConsent(ctx, { key: 'privacy', version: 1, granted: true }),
    ).rejects.toMatchObject({ status: 422, code: 'UNPROCESSABLE' });
    expect(repo.insertRecord).not.toHaveBeenCalled();
  });

  it('rejects a key with no published version', async () => {
    repo.listPublishedVersions.mockResolvedValue([version('terms', 1)]);

    await expect(
      recordConsent(ctx, { key: 'privacy', version: 1, granted: true }),
    ).rejects.toMatchObject({ status: 422 });
    expect(repo.insertRecord).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'mirrors private_entries_storage (granted: %s) to the profile flag',
    async (granted) => {
      await recordConsent(ctx, { key: 'private_entries_storage', version: 1, granted });

      expect(repo.setSavePrivateEntries).toHaveBeenCalledWith(ctx.db, USER_ID, granted);
    },
  );
});
