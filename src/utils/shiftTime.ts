interface ShiftTimeRange {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

function getShiftInterval(shift: ShiftTimeRange) {
  return {
    start: `${shift.startDate}T${shift.startTime}`,
    end: `${shift.endDate}T${shift.endTime}`,
  };
}

export function isShiftEndAfterStart(shift: ShiftTimeRange) {
  const interval = getShiftInterval(shift);

  return interval.end > interval.start;
}

export function shiftsOverlap(a: ShiftTimeRange, b: ShiftTimeRange) {
  const aInterval = getShiftInterval(a);
  const bInterval = getShiftInterval(b);

  return aInterval.start < bInterval.end && bInterval.start < aInterval.end;
}
