import { useEffect } from "react";
import { sites } from "../../data/schedule";
import { useShiftForm } from "../../hooks/useShiftForm";
import type { ShiftInput, SiteId } from "../../types/schedule";
import { FormField } from "../FormField/FormField";
import styles from "./ShiftForm.module.css";

interface ShiftFormProps {
  onSubmit: (input: ShiftInput) => Promise<void>;
  onCancel: () => void;
  initialValues?: ShiftInput;
  mode?: "create" | "edit";
  workerDisplayValue?: string;
  submitLabel?: string;
  submittingLabel?: string;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function ShiftForm({
  onSubmit,
  onCancel,
  initialValues,
  mode = "create",
  workerDisplayValue,
  submitLabel = "Schedule worker",
  submittingLabel = "Scheduling...",
  onDirtyChange,
}: ShiftFormProps) {
  const editing = mode === "edit";
  const {
    values,
    errors,
    workers,
    workersLoading,
    workersError,
    submitting,
    isDirty,
    submitError,
    liveDateTimeRangeError,
    endTimeError,
    endTimeInvalid,
    updateValue,
    handleSubmit,
  } = useShiftForm({ onSubmit, initialValues, loadWorkers: !editing });

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitError ? (
        <div className={styles.submitError} role="alert">
          <strong>{submitError.title}</strong>
          <p>{submitError.message}</p>
        </div>
      ) : null}

      <FormField
        label="Worker"
        htmlFor="shift-worker"
        error={errors.workerId ?? workersError ?? undefined}
      >
        {editing ? (
          <input
            id="shift-worker"
            value={workerDisplayValue ?? values.workerId}
            readOnly
          />
        ) : (
          <select
            id="shift-worker"
            data-modal-initial-focus
            value={values.workerId}
            onChange={(event) => updateValue("workerId", event.target.value)}
            disabled={workersLoading || Boolean(workersError) || submitting}
            aria-invalid={Boolean(errors.workerId || workersError)}
            required
          >
            <option value="">
              {workersLoading ? "Loading workers..." : "Choose a worker"}
            </option>
            {workers.map((worker) => (
              <option key={worker.id} value={worker.id}>
                {worker.name} — {worker.trade}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <FormField label="Site" htmlFor="shift-site" error={errors.siteId}>
        <select
          id="shift-site"
          data-modal-initial-focus={editing ? '' : undefined}
          value={values.siteId}
          onChange={(event) =>
            updateValue("siteId", event.target.value as SiteId | "")
          }
          disabled={submitting}
          aria-invalid={Boolean(errors.siteId)}
          required
        >
          <option value="">Choose a site</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
      </FormField>

      <div className={styles.scheduleGroup}>
        <div className={styles.scheduleFields}>
          <FormField
            label="Start date"
            htmlFor="shift-start-date"
            error={errors.startDate}
          >
            <input
              id="shift-start-date"
              type="date"
              value={values.startDate}
              onChange={(event) => updateValue("startDate", event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.startDate)}
              required
            />
          </FormField>

          <FormField
            label="Start time"
            htmlFor="shift-start-time"
            error={errors.startTime}
          >
            <input
              id="shift-start-time"
              type="time"
              value={values.startTime}
              onChange={(event) => updateValue("startTime", event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.startTime)}
              required
            />
          </FormField>

          <FormField
            label="End date"
            htmlFor="shift-end-date"
            error={errors.endDate}
          >
            <input
              id="shift-end-date"
              type="date"
              value={values.endDate}
              onChange={(event) => updateValue("endDate", event.target.value)}
              disabled={submitting}
              aria-describedby="shift-schedule-guidance"
              aria-invalid={Boolean(errors.endDate || liveDateTimeRangeError)}
              required
            />
          </FormField>

          <FormField
            label="End time"
            htmlFor="shift-end-time"
            error={endTimeError}
          >
            <input
              id="shift-end-time"
              type="time"
              value={values.endTime}
              onChange={(event) => updateValue("endTime", event.target.value)}
              disabled={submitting}
              aria-describedby="shift-schedule-guidance"
              aria-invalid={endTimeInvalid}
              required
            />
          </FormField>
        </div>

        <p
          id="shift-schedule-guidance"
          className={`${styles.scheduleGuidance} ${liveDateTimeRangeError ? styles.scheduleGuidanceError : ""}`}
          aria-live="polite"
        >
          {liveDateTimeRangeError ??
            "End date and time must be after the start date and time."}
        </p>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={submitting || (!editing && (workersLoading || Boolean(workersError)))}
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
