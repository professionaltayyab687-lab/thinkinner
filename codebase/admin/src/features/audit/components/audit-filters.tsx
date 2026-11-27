import { useId } from 'react';
import { useForm, type FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EMPTY_FILTERS } from '@/features/audit/lib/filters';
import { auditFiltersSchema, type AuditFiltersForm } from '@/features/audit/schemas';

type AuditFiltersProps = {
  /** Current filters from the URL; the form resets when they change. */
  value: AuditFiltersForm;
  onApply: (filters: AuditFiltersForm) => void;
};

function FieldMessage({ id, error }: { id: string; error: FieldError | undefined }) {
  return error?.message ? (
    <p id={id} className="text-body-sm text-error">
      {error.message}
    </p>
  ) : null;
}

/** Action, actor and date range filters for the audit log. */
export function AuditFilters({ value, onApply }: AuditFiltersProps) {
  const id = useId();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AuditFiltersForm>({
    resolver: zodResolver(auditFiltersSchema),
    values: value,
  });

  const fields = {
    action: `${id}-action`,
    actorId: `${id}-actor`,
    from: `${id}-from`,
    to: `${id}-to`,
  };

  return (
    <form
      onSubmit={handleSubmit(onApply)}
      noValidate
      aria-label="Filter audit log"
      className="grid gap-4 rounded-md border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={fields.action}>Action</Label>
        <Input
          id={fields.action}
          placeholder="user.deleted"
          autoComplete="off"
          aria-invalid={errors.action ? true : undefined}
          aria-describedby={errors.action ? `${fields.action}-error` : undefined}
          {...register('action')}
        />
        <FieldMessage id={`${fields.action}-error`} error={errors.action} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={fields.actorId}>Actor user id</Label>
        <Input
          id={fields.actorId}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={errors.actorId ? true : undefined}
          aria-describedby={errors.actorId ? `${fields.actorId}-error` : undefined}
          {...register('actorId')}
        />
        <FieldMessage id={`${fields.actorId}-error`} error={errors.actorId} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={fields.from}>From</Label>
        <Input
          id={fields.from}
          type="date"
          aria-invalid={errors.from ? true : undefined}
          aria-describedby={errors.from ? `${fields.from}-error` : undefined}
          {...register('from')}
        />
        <FieldMessage id={`${fields.from}-error`} error={errors.from} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={fields.to}>To</Label>
        <Input
          id={fields.to}
          type="date"
          aria-invalid={errors.to ? true : undefined}
          aria-describedby={errors.to ? `${fields.to}-error` : undefined}
          {...register('to')}
        />
        <FieldMessage id={`${fields.to}-error`} error={errors.to} />
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-2 lg:col-span-4">
        <Button type="submit">Apply filters</Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            reset(EMPTY_FILTERS);
            onApply(EMPTY_FILTERS);
          }}
        >
          Clear
        </Button>
      </div>
    </form>
  );
}
