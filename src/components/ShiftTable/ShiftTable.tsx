import type { Shift } from '../../types/schedule';
import styles from './ShiftTable.module.css';

interface ShiftTableProps {
  shifts: Shift[];
  onEdit?: (shiftId: string) => void;
}

export function ShiftTable({ shifts, onEdit }: ShiftTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Worker</th>
            <th>Trade</th>
            <th>Site</th>
            <th>Start</th>
            <th>End</th>
            <th><span className={styles.visuallyHidden}>Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {shifts.map((shift) => (
            <tr key={shift.id}>
              <td>
                <div className={styles.worker}>{shift.workerName}</div>
                <div className={styles.shiftId}>{shift.id}</div>
              </td>
              <td>{shift.trade}</td>
              <td>{shift.siteName}</td>
              <td>{shift.startDate} {shift.startTime}</td>
              <td>{shift.endDate} {shift.endTime}</td>
              <td>
                {onEdit ? (
                  <button type="button" className={styles.editButton} onClick={() => onEdit(shift.id)}>
                    Edit
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
