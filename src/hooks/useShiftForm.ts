import { useEffect, useState, type FormEvent } from "react";
import { listWorkers, ShiftConflictError } from "../api/scheduleApi";
import type { ShiftInput, SiteId, Worker } from "../types/schedule";

interface UseShiftFormOptions {
  onSubmit: (input: ShiftInput) => Promise<void>;
  initialValues?: ShiftInput;
  loadWorkers?: boolean;
}

interface FormValues {
  workerId: string;
  siteId: SiteId | "";
  date: string;
  startTime: string;
  endTime: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface SubmitError {
  title: string;
  message: string;
}

const timeRangeError = "End time must be later than start time.";

const emptyValues: FormValues = {
  workerId: "",
  siteId: "",
  date: "",
  startTime: "",
  endTime: "",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.workerId) errors.workerId = "Choose a worker.";
  if (!values.siteId) errors.siteId = "Choose a site.";
  if (!values.date) errors.date = "Choose a date.";
  if (!values.startTime) errors.startTime = "Choose a start time.";
  if (!values.endTime) errors.endTime = "Choose an end time.";
  if (
    values.startTime &&
    values.endTime &&
    values.endTime <= values.startTime
  ) {
    errors.endTime = timeRangeError;
  }

  return errors;
}

function getSubmitError(requestError: unknown): SubmitError {
  if (requestError instanceof ShiftConflictError) {
    return {
      title: "Worker has an overlapping shift",
      message: requestError.message,
    };
  }

  return {
    title: "Could not save shift",
    message:
      requestError instanceof Error
        ? requestError.message
        : "Could not save this shift.",
  };
}

export function useShiftForm({
  onSubmit,
  initialValues,
  loadWorkers = true,
}: UseShiftFormOptions) {
  const [values, setValues] = useState<FormValues>(() =>
    initialValues ? { ...initialValues } : emptyValues,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [workersLoading, setWorkersLoading] = useState(loadWorkers);
  const [workersError, setWorkersError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const liveTimeRangeError =
    values.startTime && values.endTime && values.endTime <= values.startTime
      ? timeRangeError
      : null;

  useEffect(() => {
    if (!loadWorkers) return;

    const controller = new AbortController();

    listWorkers(controller.signal)
      .then((result) => {
        setWorkers(result);
        setWorkersLoading(false);
      })
      .catch((requestError: unknown) => {
        if (
          requestError instanceof DOMException &&
          requestError.name === "AbortError"
        )
          return;

        setWorkersError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load workers",
        );
        setWorkersLoading(false);
      });

    return () => controller.abort();
  }, [loadWorkers]);

  const updateValue = <Key extends keyof FormValues>(
    key: Key,
    value: FormValues[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({
      ...current,
      [key]: undefined,
      ...(key === "startTime" && current.endTime === timeRangeError
        ? { endTime: undefined }
        : {}),
    }));
    setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setSubmitError(null);

    if (Object.keys(validationErrors).length > 0 || !values.siteId) return;

    setSubmitting(true);

    try {
      await onSubmit({
        workerId: values.workerId,
        siteId: values.siteId,
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
      });
    } catch (requestError: unknown) {
      setSubmitError(getSubmitError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    values,
    errors,
    workers,
    workersLoading,
    workersError,
    submitting,
    submitError,
    liveTimeRangeError,
    endTimeError:
      errors.endTime === timeRangeError ? undefined : errors.endTime,
    endTimeInvalid: Boolean(liveTimeRangeError || errors.endTime),
    updateValue,
    handleSubmit,
  };
}
