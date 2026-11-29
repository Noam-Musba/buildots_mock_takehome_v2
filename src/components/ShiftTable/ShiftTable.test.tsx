import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { seedShifts } from '../../data/schedule';
import { ShiftTable } from './ShiftTable';

afterEach(cleanup);

describe('ShiftTable', () => {
  it('renders shift information', () => {
    render(<ShiftTable shifts={[seedShifts[0]]} />);

    expect(screen.getByText('Dana Levi')).toBeInTheDocument();
    expect(screen.getByText('Electrician')).toBeInTheDocument();
    expect(screen.getByText('North Tower')).toBeInTheDocument();
    expect(screen.getByText('2026-11-30 07:00')).toBeInTheDocument();
    expect(screen.getByText('2026-11-30 15:00')).toBeInTheDocument();
  });

  it('notifies the parent when edit is selected', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(<ShiftTable shifts={[seedShifts[0]]} onEdit={onEdit} />);

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledWith('SH-2201');
  });

  it('shows distinct dates for an overnight shift', () => {
    render(
      <ShiftTable
        shifts={[{
          ...seedShifts[0],
          startTime: '22:00',
          endDate: '2026-12-01',
          endTime: '06:00',
        }]}
      />,
    );

    expect(screen.getByText('2026-11-30 22:00')).toBeInTheDocument();
    expect(screen.getByText('2026-12-01 06:00')).toBeInTheDocument();
  });
});
