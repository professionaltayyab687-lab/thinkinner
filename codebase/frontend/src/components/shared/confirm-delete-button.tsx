'use client';

import { useState } from 'react';
import { Trash2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type ConfirmDeleteButtonProps = {
  /** Accessible name of the icon button, e.g. "Delete check-in from 1 Dec". */
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  errorMessage: string;
  /** Deletes the item; a rejection keeps the dialog open with the error. */
  onConfirm: () => Promise<unknown>;
};

/** An icon button that deletes one item after a confirmation dialog. */
export function ConfirmDeleteButton({
  label,
  title,
  description,
  confirmLabel,
  errorMessage,
  onConfirm,
}: ConfirmDeleteButtonProps) {
  const t = useTranslations('common');
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setPending(true);
    setFailed(false);
    try {
      await onConfirm();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setFailed(false);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Trash2Icon aria-hidden="true" />
          <span className="sr-only">{label}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {failed ? (
          <Alert variant="error" role="alert">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">{t('cancel')}</Button>
          </DialogClose>
          <Button variant="destructive" onClick={() => void confirm()} loading={pending}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
