import { z } from 'zod';

export const ACCEPT_INVITE_PATH = '/accept-invite';

const tokensSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

export type InviteHash =
  | { kind: 'tokens'; accessToken: string; refreshToken: string }
  | { kind: 'error' }
  | { kind: 'none' };

/** Reads the URL fragment Supabase adds when an email link redirects to the Site URL. */
export function parseInviteHash(hash: string): InviteHash {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (params.has('error') || params.has('error_code')) return { kind: 'error' };
  const tokens = tokensSchema.safeParse(Object.fromEntries(params));
  if (!tokens.success) return { kind: 'none' };
  return {
    kind: 'tokens',
    accessToken: tokens.data.access_token,
    refreshToken: tokens.data.refresh_token,
  };
}

/** True for a fragment that belongs on the invite page: an invite session or an expired email link. */
export function isInviteHash(hash: string): boolean {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return params.get('type') === 'invite' || params.get('error_code') === 'otp_expired';
}
