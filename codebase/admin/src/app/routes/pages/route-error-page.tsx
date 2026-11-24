import { CircleAlertIcon } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { isApiError } from '@/lib/api';

function reference(error: unknown): string | undefined {
  if (isApiError(error)) return error.requestId ? `Request id: ${error.requestId}` : undefined;
  if (isRouteErrorResponse(error)) return `Status ${error.status}`;
  return undefined;
}

/** Route error boundary. Shows no error message or stack: those can carry internal details. */
export function RouteErrorPage() {
  const error = useRouteError();
  const ref = reference(error);

  return (
    <div className="mx-auto flex max-w-reading flex-col gap-4 px-4 py-12">
      <Alert variant="error">
        <CircleAlertIcon aria-hidden="true" />
        <AlertTitle>Something went wrong</AlertTitle>
        <AlertDescription>
          <p>This page could not be shown. Try again, or go back to the dashboard.</p>
          {ref ? <p>{ref}</p> : null}
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Try again</Button>
        <Button asChild variant="secondary">
          <a href="/">Go to dashboard</a>
        </Button>
      </div>
    </div>
  );
}
