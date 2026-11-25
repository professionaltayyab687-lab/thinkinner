import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder while a form that depends on the request (query, session) streams in. */
export function AuthFormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
