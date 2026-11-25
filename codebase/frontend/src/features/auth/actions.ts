'use server';

import { redirect } from 'next/navigation';

import { LOGIN_PATH } from '@/config/routes';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/** Ends the session (clears the auth cookies) and sends the user to the login page. */
export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}
