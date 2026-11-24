import { PageHeader } from '@/components/layout/page-header';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="An overview of platform activity." />
      <Card>
        <CardHeader>
          <CardTitle>Nothing to show yet</CardTitle>
          <CardDescription>
            Summaries of users, content and professionals will appear here as those areas are
            built.
          </CardDescription>
        </CardHeader>
      </Card>
    </>
  );
}
