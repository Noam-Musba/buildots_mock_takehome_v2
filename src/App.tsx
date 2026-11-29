import { useState } from 'react';
import styles from './App.module.css';
import { sites } from './data/schedule';
import { useShifts } from './hooks/useShifts';
import type { SiteId } from './types/schedule';
import { ErrorState } from './components/ErrorState/ErrorState';
import { PageShell } from './components/PageShell/PageShell';
import { ShiftTable } from './components/ShiftTable/ShiftTable';
import { Spinner } from './components/Spinner/Spinner';

export function App() {
  const [siteId, setSiteId] = useState<SiteId | 'all'>('all');
  const { shifts, loading, error, reload } = useShifts(siteId);

  return (
    <PageShell
      title="Crew schedule"
      subtitle="Review upcoming crew assignments across active sites."
      actions={
        <button type="button" className={styles.refreshButton} onClick={reload}>
          Refresh
        </button>
      }
    >
      <section className={styles.card}>
        <div className={styles.toolbar}>
          <label>
            <span>Site</span>
            <select
              value={siteId}
              onChange={(event) => setSiteId(event.target.value as SiteId | 'all')}
            >
              <option value="all">All sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>{site.name}</option>
              ))}
            </select>
          </label>

          {!loading && !error ? (
            <span className={styles.count}>
              {shifts.length} {shifts.length === 1 ? 'shift' : 'shifts'}
            </span>
          ) : null}
        </div>

        <div className={styles.content}>
          {loading ? <Spinner label="Loading schedule..." /> : null}
          {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}
          {!loading && !error && shifts.length === 0 ? (
            <p className={styles.empty}>No shifts match this site.</p>
          ) : null}
          {!loading && !error && shifts.length > 0 ? (
            <ShiftTable shifts={shifts} />
          ) : null}
        </div>
      </section>
    </PageShell>
  );
}
