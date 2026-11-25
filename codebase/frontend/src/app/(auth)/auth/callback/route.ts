import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

import { LOGIN_PATH, safeNextPath } from '@/config/routes';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const otpTypeSchema = z.enum([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]) satisfies z.ZodType<EmailOtpType>;

/**
 * Landing point of Supabase email links (confirm signup, reset password).
 * Supports the PKCE `code` link and the `token_hash` + `type` template link,
 * starts the session in cookies and redirects to `next`.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = request.nextUrl.searchParams;
  const next = safeNextPath(params.get('next'));
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const type = otpTypeSchema.safeParse(params.get('type'));

  const supabase = await createSupabaseServerClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type.success) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type.data });
    ok = !error;
  }

  if (!ok) {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set('error', 'link');
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(next, request.url));
}
