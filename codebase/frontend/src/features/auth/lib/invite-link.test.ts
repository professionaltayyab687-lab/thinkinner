import { describe, expect, it } from 'vitest';

import { isInviteHash, parseInviteHash } from '@/features/auth/lib/invite-link';

describe('invite link fragment', () => {
  it('reads the session tokens', () => {
    expect(parseInviteHash('#access_token=a&refresh_token=r&type=invite')).toEqual({
      kind: 'tokens',
      accessToken: 'a',
      refreshToken: 'r',
    });
  });

  it('reports an expired link and ignores incomplete fragments', () => {
    expect(parseInviteHash('#error=access_denied&error_code=otp_expired')).toEqual({
      kind: 'error',
    });
    expect(parseInviteHash('#access_token=a')).toEqual({ kind: 'none' });
    expect(parseInviteHash('')).toEqual({ kind: 'none' });
  });

  it('forwards only invite and expired-link fragments', () => {
    expect(isInviteHash('#type=invite')).toBe(true);
    expect(isInviteHash('#error_code=otp_expired')).toBe(true);
    expect(isInviteHash('#type=recovery')).toBe(false);
  });
});
