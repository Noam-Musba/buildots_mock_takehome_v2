import { seedShifts, sites, workers } from '../data/schedule';
import type { Shift, ShiftInput, ShiftQuery, SiteId, Worker } from '../types/schedule';

let shifts: Shift[] = seedShifts.map((shift) => ({ ...shift }));
let nextId = 2300;

export class ShiftConflictError extends Error {
  constructor(message = 'This worker already has an overlapping shift.') {
    super(message);
    this.name = 'ShiftConflictError';
  }
}

const delay = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(resolve, ms);

    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timeout);
        reject(new DOMException('Request aborted', 'AbortError'));
      },
      { once: true },
    );
  });

const maybeFail = () => {
  if (Math.random() < 0.05) {
    throw new Error('Temporary network error');
  }
};

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart < bEnd && bStart < aEnd;
}

function findWorker(workerId: string): Worker {
  const worker = workers.find((item) => item.id === workerId);
  if (!worker) throw new Error('Worker not found');
  return worker;
}

function findSite(siteId: SiteId) {
  const site = sites.find((item) => item.id === siteId);
  if (!site) throw new Error('Site not found');
  return site;
}

function ensureNoConflict(input: ShiftInput, excludedShiftId?: string) {
  const conflict = shifts.find(
    (shift) =>
      shift.id !== excludedShiftId &&
      shift.workerId === input.workerId &&
      shift.date === input.date &&
      overlaps(input.startTime, input.endTime, shift.startTime, shift.endTime),
  );

  if (conflict) {
    throw new ShiftConflictError(
      `${conflict.workerName} is already scheduled from ${conflict.startTime} to ${conflict.endTime}.`,
    );
  }
}

function buildShift(id: string, input: ShiftInput): Shift {
  const worker = findWorker(input.workerId);
  const site = findSite(input.siteId);

  return {
    id,
    workerId: worker.id,
    workerName: worker.name,
    trade: worker.trade,
    siteId: site.id,
    siteName: site.name,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
  };
}

export async function listShifts(query: ShiftQuery = {}, signal?: AbortSignal): Promise<Shift[]> {
  await delay(400 + Math.random() * 450, signal);
  maybeFail();

  const result =
    !query.siteId || query.siteId === 'all'
      ? shifts
      : shifts.filter((shift) => shift.siteId === query.siteId);

  return [...result]
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
    .map((shift) => ({ ...shift }));
}

export async function listWorkers(signal?: AbortSignal): Promise<Worker[]> {
  await delay(250 + Math.random() * 300, signal);
  maybeFail();
  return workers.map((worker) => ({ ...worker }));
}

export async function createShift(input: ShiftInput): Promise<Shift> {
  await delay(500 + Math.random() * 350);
  maybeFail();
  ensureNoConflict(input);

  const created = buildShift(`SH-${nextId++}`, input);
  shifts = [...shifts, created];
  return { ...created };
}

export async function updateShift(id: string, input: ShiftInput): Promise<Shift> {
  await delay(500 + Math.random() * 350);
  maybeFail();

  const index = shifts.findIndex((shift) => shift.id === id);
  if (index === -1) throw new Error('Shift not found');

  ensureNoConflict(input, id);

  const updated = buildShift(id, input);
  shifts = shifts.map((shift, shiftIndex) => shiftIndex === index ? updated : shift);
  return { ...updated };
}

export function resetMockSchedule() {
  shifts = seedShifts.map((shift) => ({ ...shift }));
  nextId = 2300;
}
