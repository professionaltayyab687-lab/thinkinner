import { useId, useState } from 'react';
import { CircleAlertIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authErrorMessage } from '@/features/auth/lib/auth-error';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';
import { supabase } from '@/lib/supabase/client';

/** Email and password sign-in. The login page redirects once the session appears. */
export function LoginForm() {
  const id = useId();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) setFormError(authErrorMessage(error));
  }

  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {formError ? (
        <Alert variant="error">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>{formError}</AlertTitle>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
          {...register('email')}
        />
        {errors.email?.message ? (
          <p id={`${emailId}-error`} className="text-body-sm text-error">
            {errors.email.message}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={passwordId}>Password</Label>
        <Input
          id={passwordId}
          type="password"
          autoComplete="current-password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? `${passwordId}-error` : undefined}
          {...register('password')}
        />
        {errors.password?.message ? (
          <p id={`${passwordId}-error`} className="text-body-sm text-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
