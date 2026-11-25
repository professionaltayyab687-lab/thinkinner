import type { ReactNode } from 'react';

import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';

type AuthCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

/** Shared frame for the auth pages; the title is the page's h1. */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <Card>
      <CardHeader>
        <h1 className="text-h2 font-semibold text-heading">{title}</h1>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
