import type { ReactNode } from 'react';

import { Wordmark } from '@/components/layout/wordmark';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type AuthScreenProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Centred card used by the pages outside the admin layout (login, access not allowed). */
export function AuthScreen({ title, description, children }: AuthScreenProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="text-center">
          <Wordmark />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              <h1>{title}</h1>
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          {children}
        </Card>
      </div>
    </main>
  );
}
