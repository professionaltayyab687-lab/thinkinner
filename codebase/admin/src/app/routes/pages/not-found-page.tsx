import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <PageHeader
      title="Page not found"
      description="This address does not match any admin page."
      actions={
        <Button asChild variant="secondary">
          <Link to="/">Go to dashboard</Link>
        </Button>
      }
    />
  );
}
