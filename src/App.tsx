import { useState } from 'react';
import styles from './App.module.css';
import { createShift, updateShift } from './api/scheduleApi';
import { sites } from './data/schedule';
import { useShifts } from './hooks/useShifts';
import type { ShiftInput, SiteId } from './types/schedule';
import { ErrorState } from './components/ErrorState/ErrorState';
import { Modal } from './components/Modal/Modal';
import { PageShell } from './components/PageShell/PageShell';
import { ShiftForm } from './components/ShiftForm/ShiftForm';
import { ShiftTable } from './components/ShiftTable/ShiftTable';
import { Spinner } from './components/Spinner/Spinner';

export function App() {
  const [siteId, setSiteId] = useState<SiteId | 'all'>('all');
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [formDirty, setFormDirty] = useState(false);
  const { shifts, loading, error, reload, applyShift } = useShifts(siteId);
  const editingShift = shifts.find((shift) => shift.id === editingShiftId) ?? null;

  const confirmFormClose = (closeForm: () => void) => {
    if (
      formDirty &&
      !window.confirm('You have unsaved changes. Discard them?')
    ) {
      return;
    }

    setFormDirty(false);
    closeForm();
  };

  const closeCreateForm = () => confirmFormClose(() => setCreateFormOpen(false));
  const closeEditForm = () => confirmFormClose(() => setEditingShiftId(null));

  const handleCreateShift = async (input: ShiftInput) => {
    const createdShift = await createShift(input);
    applyShift(createdShift);
    setFormDirty(false);
    setCreateFormOpen(false);
  };

  const handleUpdateShift = async (input: ShiftInput) => {
    if (!editingShift) return;

    const updatedShift = await updateShift(editingShift.id, input);
    applyShift(updatedShift);
    setFormDirty(false);
    setEditingShiftId(null);
  };

  return (
    <>
      <PageShell
        title="Crew schedule"
        subtitle="Review upcoming crew assignments across active sites."
        actions={
          <div className={styles.headerActions}>
            <button type="button" className={styles.refreshButton} onClick={reload}>
              Refresh
            </button>
            <button
              type="button"
              className={styles.scheduleButton}
              onClick={() => {
                setFormDirty(false);
                setCreateFormOpen(true);
              }}
            >
              Schedule worker
            </button>
          </div>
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
              <ShiftTable
                shifts={shifts}
                onEdit={(shiftId) => {
                  setFormDirty(false);
                  setEditingShiftId(shiftId);
                }}
              />
            ) : null}
          </div>
        </section>
      </PageShell>

      <Modal
        open={createFormOpen}
        title="Schedule worker"
        onClose={closeCreateForm}
      >
        <ShiftForm
          onSubmit={handleCreateShift}
          onCancel={closeCreateForm}
          onDirtyChange={setFormDirty}
        />
      </Modal>

      <Modal
        open={Boolean(editingShift)}
        title="Edit shift"
        onClose={closeEditForm}
      >
        {editingShift ? (
          <ShiftForm
            key={editingShift.id}
            mode="edit"
            initialValues={{
              workerId: editingShift.workerId,
              siteId: editingShift.siteId,
              startDate: editingShift.startDate,
              startTime: editingShift.startTime,
              endDate: editingShift.endDate,
              endTime: editingShift.endTime,
            }}
            workerDisplayValue={`${editingShift.workerName} — ${editingShift.trade}`}
            submitLabel="Save changes"
            submittingLabel="Saving..."
            onSubmit={handleUpdateShift}
            onCancel={closeEditForm}
            onDirtyChange={setFormDirty}
          />
        ) : null}
      </Modal>
    </>
  );
}
