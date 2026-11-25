import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type AuthAlertProps = {
  variant: 'error' | 'success';
  title: string;
  children?: ReactNode;
};

export function AuthAlert({ variant, title, children }: AuthAlertProps) {
  const Icon = variant === 'error' ? CircleAlertIcon : CircleCheckIcon;
  return (
    <Alert variant={variant}>
      <Icon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      {children ? <AlertDescription>{children}</AlertDescription> : null}
    </Alert>
  );
}
