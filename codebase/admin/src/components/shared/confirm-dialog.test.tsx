// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ConfirmDialog } from '@/components/shared/confirm-dialog';

afterEach(cleanup);

function renderDialog(onConfirm = vi.fn()) {
  render(
    <ConfirmDialog
      open
      onOpenChange={vi.fn()}
      title="Delete account"
      description="This cannot be undone."
      confirmLabel="Delete"
      onConfirm={onConfirm}
      typedConfirmation={{ value: 'Sana@Example.test', label: 'Type the email' }}
    />,
  );
  return {
    onConfirm,
    input: screen.getByLabelText('Type the email'),
    confirm: screen.getByRole('button', { name: 'Delete' }),
  };
}

describe('ConfirmDialog typed confirmation', () => {
  it('keeps the confirm button disabled until the value matches', () => {
    const { input, confirm, onConfirm } = renderDialog();

    expect(confirm).toHaveProperty('disabled', true);
    fireEvent.change(input, { target: { value: 'sana@example' } });
    expect(confirm).toHaveProperty('disabled', true);
    fireEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('accepts the value ignoring case and surrounding spaces', () => {
    const { input, confirm, onConfirm } = renderDialog();

    fireEvent.change(input, { target: { value: '  sana@example.TEST ' } });
    expect(confirm).toHaveProperty('disabled', false);
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
