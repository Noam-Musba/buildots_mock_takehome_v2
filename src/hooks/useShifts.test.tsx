import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listShifts } from '../api/scheduleApi';
import { seedShifts } from '../data/schedule';
import type { Shift } from '../types/schedule';
import { useShifts } from './useShifts';

vi.mock('../api/scheduleApi', () => ({
  listShifts: vi.fn(),
}));

afterEach(cleanup);

beforeEach(() => {
  vi.mocked(listShifts).mockReset();
});

describe('useShifts', () => {
  it('adds a confirmed shift locally and keeps the schedule ordered', async () => {
    vi.mocked(listShifts).mockResolvedValue([seedShifts[1], seedShifts[2]]);
    const { result } = renderHook(() => useShifts('all'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    const createdShift: Shift = {
      ...seedShifts[0],
      id: 'SH-2300',
      startDate: '2026-12-01',
      startTime: '06:00',
      endDate: '2026-12-01',
      endTime: '14:00',
    };

    act(() => result.current.applyShift(createdShift));

    expect(result.current.shifts.map((shift) => shift.id)).toEqual([
      'SH-2202',
      'SH-2300',
      'SH-2203',
    ]);
    expect(listShifts).toHaveBeenCalledTimes(1);
  });

  it('keeps the active site filter intact for create and edit results', async () => {
    vi.mocked(listShifts).mockResolvedValue([seedShifts[0], seedShifts[2]]);
    const { result } = renderHook(() => useShifts('north-tower'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    const createdOutsideFilter: Shift = {
      ...seedShifts[1],
      id: 'SH-2300',
    };
    act(() => result.current.applyShift(createdOutsideFilter));

    expect(result.current.shifts.map((shift) => shift.id)).toEqual([
      'SH-2201',
      'SH-2203',
    ]);

    const editedOutsideFilter: Shift = {
      ...seedShifts[0],
      siteId: 'harbor',
      siteName: 'Harbor Complex',
    };
    act(() => result.current.applyShift(editedOutsideFilter));

    expect(result.current.shifts.map((shift) => shift.id)).toEqual(['SH-2203']);
    expect(listShifts).toHaveBeenCalledTimes(1);
  });
});
