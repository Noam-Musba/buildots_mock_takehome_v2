import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { useState } from 'react';
import { Modal } from './Modal';

afterEach(cleanup);

function ModalHarness() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <Modal open={open} title="Keyboard test" onClose={() => setOpen(false)}>
        <input aria-label="Preferred field" data-modal-initial-focus />
        <button type="button">Last action</button>
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('keeps initial focus inside when the preferred element is disabled', () => {
    render(
      <Modal open title="Loading test" onClose={() => undefined}>
        <button type="button" data-modal-initial-focus disabled>
          Loading
        </button>
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Loading test' })).toHaveFocus();
  });

  it('moves focus inside, traps tab navigation, and restores focus after closing', async () => {
    const user = userEvent.setup();

    render(<ModalHarness />);

    const opener = screen.getByRole('button', { name: 'Open dialog' });
    await user.click(opener);

    const preferredField = screen.getByRole('textbox', { name: 'Preferred field' });
    const lastAction = screen.getByRole('button', { name: 'Last action' });
    const closeButton = screen.getByRole('button', { name: 'Close dialog' });

    expect(preferredField).toHaveFocus();

    await user.tab();
    expect(lastAction).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();
    await user.tab();
    expect(preferredField).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('wraps backward from the first focusable element', async () => {
    const user = userEvent.setup();

    render(<ModalHarness />);
    await user.click(screen.getByRole('button', { name: 'Open dialog' }));

    screen.getByRole('button', { name: 'Close dialog' }).focus();
    await user.tab({ shift: true });

    expect(screen.getByRole('button', { name: 'Last action' })).toHaveFocus();
  });
});
