import { useId, useState, type ReactNode } from 'react';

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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  /** Shown above the buttons when the action failed. */
  errorMessage?: string | null;
  /** When set, the admin must type this value (case-insensitive) before confirming. */
  typedConfirmation?: { value: string; label: ReactNode };
  destructive?: boolean;
};

/** Confirmation for destructive or irreversible actions, optionally requiring typed text. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending = false,
  errorMessage,
  typedConfirmation,
  destructive = true,
}: ConfirmDialogProps) {
  const inputId = useId();
  const [typed, setTyped] = useState('');

  const matches =
    !typedConfirmation ||
    typed.trim().toLowerCase() === typedConfirmation.value.trim().toLowerCase();

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    if (!next) setTyped('');
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={!isPending}>
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (matches && !isPending) onConfirm();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {typedConfirmation ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor={inputId}>{typedConfirmation.label}</Label>
              <Input
                id={inputId}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                disabled={isPending}
              />
            </div>
          ) : null}
          {errorMessage ? (
            <Alert variant="error">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" disabled={isPending}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'primary'}
              disabled={!matches}
              loading={isPending}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
