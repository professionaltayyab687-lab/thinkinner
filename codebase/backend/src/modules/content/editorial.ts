import { ConflictError } from '../../shared/errors/app-error.js';

/** Editorial status of lessons and exercises (content migration check constraint). */
export const CONTENT_STATUSES = ['draft', 'in_review', 'published', 'archived'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const EDITORIAL_ACTIONS = ['submit', 'publish', 'archive', 'restore'] as const;
export type EditorialAction = (typeof EDITORIAL_ACTIONS)[number];

/**
 * draft -> in_review (submit) -> published (publish). Anything not yet archived can be archived;
 * archived goes back to draft (restore) so it can be edited and reviewed again.
 */
const TRANSITIONS: Record<EditorialAction, { from: readonly ContentStatus[]; to: ContentStatus }> =
  {
    submit: { from: ['draft'], to: 'in_review' },
    publish: { from: ['in_review'], to: 'published' },
    archive: { from: ['draft', 'in_review', 'published'], to: 'archived' },
    restore: { from: ['archived'], to: 'draft' },
  };

export function canTransition(current: ContentStatus, action: EditorialAction): boolean {
  return TRANSITIONS[action].from.includes(current);
}

/** The status after `action`; 409 when the action is not allowed from `current`. */
export function nextStatus(current: ContentStatus, action: EditorialAction): ContentStatus {
  if (!canTransition(current, action)) {
    throw new ConflictError(`Cannot ${action} an item that is ${current.replace('_', ' ')}`);
  }
  return TRANSITIONS[action].to;
}

/** Content and metadata can change only before publishing. Archive and restore to edit later. */
export function isEditable(status: ContentStatus): boolean {
  return status === 'draft' || status === 'in_review';
}

/** Soft delete is allowed for anything that is not live. */
export function isDeletable(status: ContentStatus): boolean {
  return status !== 'published';
}

/** Past-tense audit verb per action, e.g. `lesson.published`. */
export const AUDIT_VERB: Record<EditorialAction, string> = {
  submit: 'submitted',
  publish: 'published',
  archive: 'archived',
  restore: 'restored',
};
