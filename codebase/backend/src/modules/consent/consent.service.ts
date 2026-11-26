import { UnprocessableError } from '../../shared/errors/app-error.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import {
  insertRecord,
  listOwnRecords,
  listPublishedVersions,
  setSavePrivateEntries,
} from './consent.repository.js';
import type {
  ConsentDecision,
  ConsentKey,
  ConsentOverview,
  ConsentRecord,
  ConsentState,
  ConsentVersion,
} from './consent.types.js';

function latestPerKey(versions: ConsentVersion[]): ConsentVersion[] {
  const latest = new Map<ConsentKey, ConsentVersion>();
  for (const v of versions) {
    const seen = latest.get(v.key);
    if (!seen || v.version > seen.version) latest.set(v.key, v);
  }
  return [...latest.values()];
}

/** `records` must be newest first. */
function toStates(latest: ConsentVersion[], records: ConsentRecord[]): ConsentState[] {
  return latest.map((v) => {
    const last = records.find((r) => r.key === v.key);
    return {
      key: v.key,
      required: v.required,
      latestVersion: v.version,
      recordedVersion: last?.version ?? null,
      granted: last?.granted ?? false,
      recordedAt: last?.createdAt ?? null,
      isCurrent: last !== undefined && last.granted && last.version === v.version,
    };
  });
}

/** Latest published version of each key. */
export async function listLatestVersions(ctx: RequestContext): Promise<ConsentVersion[]> {
  return latestPerKey(await listPublishedVersions(ctx.db));
}

async function loadStates(
  ctx: RequestContext,
): Promise<{ states: ConsentState[]; records: ConsentRecord[] }> {
  const [latest, records] = await Promise.all([
    listLatestVersions(ctx),
    listOwnRecords(ctx.db, ctx.userId),
  ]);
  return { states: toStates(latest, records), records };
}

export async function getOwnConsents(ctx: RequestContext): Promise<ConsentOverview> {
  const { states, records } = await loadStates(ctx);
  return { current: states, history: records };
}

/** Keys of required documents the caller has not accepted in their latest version. */
export async function listMissingRequiredConsents(ctx: RequestContext): Promise<ConsentKey[]> {
  const { states } = await loadStates(ctx);
  return states.filter((s) => s.required && !s.isCurrent).map((s) => s.key);
}

/** Records accepting or withdrawing a consent. Only the latest published version is accepted. */
export async function recordConsent(
  ctx: RequestContext,
  decision: ConsentDecision,
): Promise<ConsentRecord> {
  const latest = (await listLatestVersions(ctx)).find((v) => v.key === decision.key);
  if (!latest) throw new UnprocessableError('This document is not published');
  if (decision.version !== latest.version) {
    throw new UnprocessableError('This version is outdated. Review the latest version');
  }

  const record = await insertRecord(ctx.db, ctx.userId, decision);
  if (decision.key === 'private_entries_storage') {
    await setSavePrivateEntries(ctx.db, ctx.userId, decision.granted);
  }
  return record;
}
