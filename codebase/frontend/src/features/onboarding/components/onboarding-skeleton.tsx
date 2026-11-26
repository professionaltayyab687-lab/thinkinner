import { Skeleton } from '@/components/ui/skeleton';

/** Matches the onboarding layout: progress, heading, description, options, button. */
export function OnboardingSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-6 w-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-full" />
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <Skeleton className="h-11 w-32" />
    </div>
  );
}
