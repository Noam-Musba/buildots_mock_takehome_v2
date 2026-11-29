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
}

export function ShiftForm({
  onSubmit,
  onCancel,
  initialValues,
  mode = "create",
  workerDisplayValue,
  submitLabel = "Schedule worker",
  submittingLabel = "Scheduling...",
}: ShiftFormProps) {
  const editing = mode === "edit";
  const {
    values,
    errors,
    workers,
    workersLoading,
    workersError,
    submitting,
    submitError,
    liveTimeRangeError,
    endTimeError,
    endTimeInvalid,
    updateValue,
    handleSubmit,
  } = useShiftForm({ onSubmit, initialValues, loadWorkers: !editing });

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

      <FormField label="Date" htmlFor="shift-date" error={errors.date}>
        <input
          id="shift-date"
          type="date"
          value={values.date}
          onChange={(event) => updateValue("date", event.target.value)}
          disabled={submitting}
          aria-invalid={Boolean(errors.date)}
          required
        />
      </FormField>

      <div className={styles.timeGroup}>
        <div className={styles.timeFields}>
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
              aria-describedby="shift-time-guidance"
              aria-invalid={endTimeInvalid}
              required
            />
          </FormField>
        </div>

        <p
          id="shift-time-guidance"
          className={`${styles.timeGuidance} ${liveTimeRangeError ? styles.timeGuidanceError : ""}`}
          aria-live="polite"
        >
          {liveTimeRangeError ?? "Choose an end time after the start time."}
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
