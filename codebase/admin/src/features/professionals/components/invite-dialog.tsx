import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { describedBy, FormField } from '@/features/content';
import { useInviteProfessional } from '@/features/professionals/api/professionals';
import { professionalErrorText } from '@/features/professionals/lib/api-error-text';
import { PROFESSIONAL_TYPE_LABEL } from '@/features/professionals/lib/labels';
import { inviteFormSchema, PROFESSIONAL_TYPES } from '@/features/professionals/schemas';
import type { AdminProfessional, InviteForm } from '@/features/professionals/types';

type InviteDialogProps = {
  onClose: () => void;
  onInvited: (professional: AdminProfessional) => void;
};

/** Mounted only while open, so each invite starts with an empty form. */
export function InviteDialog({ onClose, onInvited }: InviteDialogProps) {
  const id = useId();
  const invite = useInviteProfessional();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteForm>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { email: '', displayName: '', professionalType: 'clinical_psychologist' },
  });
  const f = (name: string) => `${id}-${name}`;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !invite.isPending) onClose();
      }}
    >
      <DialogContent showCloseButton={!invite.isPending}>
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={handleSubmit((values) => invite.mutate(values, { onSuccess: onInvited }))}
        >
          <DialogHeader>
            <DialogTitle>Invite a professional</DialogTitle>
            <DialogDescription>
              They get an email invitation, or the professional role if they already have an
              account. They stay hidden until you verify their profile.
            </DialogDescription>
          </DialogHeader>
          <fieldset disabled={invite.isPending} className="flex flex-col gap-4">
            <FormField id={f('email')} label="Email" error={errors.email?.message}>
              <Input
                id={f('email')}
                type="email"
                autoComplete="off"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy(f('email'), errors.email?.message)}
                {...register('email')}
              />
            </FormField>
            <FormField id={f('name')} label="Name" error={errors.displayName?.message}>
              <Input
                id={f('name')}
                autoComplete="off"
                aria-invalid={errors.displayName ? true : undefined}
                aria-describedby={describedBy(f('name'), errors.displayName?.message)}
                {...register('displayName')}
              />
            </FormField>
            <FormField id={f('type')} label="Type" error={errors.professionalType?.message}>
              <NativeSelect id={f('type')} {...register('professionalType')}>
                {PROFESSIONAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {PROFESSIONAL_TYPE_LABEL[type]}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
          </fieldset>
          {invite.error ? (
            <Alert variant="error">
              <AlertDescription>{professionalErrorText(invite.error)}</AlertDescription>
            </Alert>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={invite.isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={invite.isPending}>
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
