import { describe, expect, it } from 'vitest';
import { ConflictError } from '../../shared/errors/app-error.js';
import {
  canTransition,
  CONTENT_STATUSES,
  EDITORIAL_ACTIONS,
  type ContentStatus,
  type EditorialAction,
  isDeletable,
  isEditable,
  nextStatus,
} from './editorial.js';

const ALLOWED: [ContentStatus, EditorialAction, ContentStatus][] = [
  ['draft', 'submit', 'in_review'],
  ['in_review', 'publish', 'published'],
  ['draft', 'archive', 'archived'],
  ['in_review', 'archive', 'archived'],
  ['published', 'archive', 'archived'],
  ['archived', 'restore', 'draft'],
];

describe('editorial state machine', () => {
  it.each(ALLOWED)('%s --%s--> %s', (from, action, to) => {
    expect(canTransition(from, action)).toBe(true);
    expect(nextStatus(from, action)).toBe(to);
  });

  const blocked = CONTENT_STATUSES.flatMap((from) =>
    EDITORIAL_ACTIONS.filter((action) => !ALLOWED.some(([f, a]) => f === from && a === action)).map(
      (action) => [from, action] as const,
    ),
  );

  it.each(blocked)('blocks %s --%s-->', (from, action) => {
    expect(canTransition(from, action)).toBe(false);
    expect(() => nextStatus(from, action)).toThrow(ConflictError);
  });

  it('never publishes straight from draft or archived', () => {
    expect(canTransition('draft', 'publish')).toBe(false);
    expect(canTransition('archived', 'publish')).toBe(false);
  });

  it('allows edits only before publishing and deletes only when not live', () => {
    expect(CONTENT_STATUSES.filter(isEditable)).toEqual(['draft', 'in_review']);
    expect(CONTENT_STATUSES.filter(isDeletable)).toEqual(['draft', 'in_review', 'archived']);
  });
});
