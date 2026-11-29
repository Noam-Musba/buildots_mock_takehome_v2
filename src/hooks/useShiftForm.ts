import { useEffect, useState, type FormEvent } from "react";
import { listWorkers, ShiftConflictError } from "../api/scheduleApi";
import type { ShiftInput, SiteId, Worker } from "../types/schedule";
import { isShiftEndAfterStart } from "../utils/shiftTime";

interface UseShiftFormOptions {
  onSubmit: (input: ShiftInput) => Promise<void>;
  initialValues?: ShiftInput;
  loadWorkers?: boolean;
}

interface FormValues {
  workerId: string;
  siteId: SiteId | "";
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface SubmitError {
  title: string;
  message: string;
}

const dateTimeRangeError = "End date and time must be after the start date and time.";
const dateTimeFields: Array<keyof FormValues> = [
  "startDate",
  "startTime",
  "endDate",
  "endTime",
];

const emptyValues: FormValues = {
  workerId: "",
  siteId: "",
  startDate: "",
  startTime: "",
  endDate: "",
  endTime: "",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.workerId) errors.workerId = "Choose a worker.";
  if (!values.siteId) errors.siteId = "Choose a site.";
  if (!values.startDate) errors.startDate = "Choose a start date.";
  if (!values.startTime) errors.startTime = "Choose a start time.";
  if (!values.endDate) errors.endDate = "Choose an end date.";
  if (!values.endTime) errors.endTime = "Choose an end time.";
  if (
    values.startDate &&
    values.startTime &&
    values.endDate &&
    values.endTime &&
    !isShiftEndAfterStart(values)
  ) {
    errors.endTime = dateTimeRangeError;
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
  const [initialFormValues] = useState<FormValues>(() =>
    initialValues ? { ...initialValues } : emptyValues,
  );
  const [values, setValues] = useState<FormValues>(() => ({
    ...initialFormValues,
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [workersLoading, setWorkersLoading] = useState(loadWorkers);
  const [workersError, setWorkersError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const liveDateTimeRangeError =
    values.startDate &&
    values.startTime &&
    values.endDate &&
    values.endTime &&
    !isShiftEndAfterStart(values)
      ? dateTimeRangeError
      : null;
  const isDirty = (Object.keys(initialFormValues) as Array<keyof FormValues>).some(
    (key) => values[key] !== initialFormValues[key],
  );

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
    setValues((current) => ({
      ...current,
      [key]: value,
      ...(key === "startDate" &&
      (!current.endDate || current.endDate === current.startDate)
        ? { endDate: value }
        : {}),
    }));
    setErrors((current) => ({
      ...current,
      [key]: undefined,
      ...(dateTimeFields.includes(key) && current.endTime === dateTimeRangeError
        ? { endTime: undefined }
        : {}),
      ...(key === "startDate" ? { endDate: undefined } : {}),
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
        startDate: values.startDate,
        startTime: values.startTime,
        endDate: values.endDate,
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
    isDirty,
    submitError,
    liveDateTimeRangeError,
    endTimeError:
      errors.endTime === dateTimeRangeError ? undefined : errors.endTime,
    endTimeInvalid: Boolean(liveDateTimeRangeError || errors.endTime),
    updateValue,
    handleSubmit,
  };
}
