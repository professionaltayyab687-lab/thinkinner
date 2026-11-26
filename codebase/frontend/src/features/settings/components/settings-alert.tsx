import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type SettingsAlertProps = {
  variant: 'error' | 'success';
  title: string;
  children?: ReactNode;
};

export function SettingsAlert({ variant, title, children }: SettingsAlertProps) {
  const Icon = variant === 'error' ? CircleAlertIcon : CircleCheckIcon;
  return (
    <Alert variant={variant}>
      <Icon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      {children ? <AlertDescription>{children}</AlertDescription> : null}
    </Alert>
  );
}
