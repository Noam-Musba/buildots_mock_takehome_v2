import type { PropsWithChildren } from 'react';
import styles from './FormField.module.css';

interface FormFieldProps extends PropsWithChildren {
  label: string;
  htmlFor: string;
  error?: string;
}

export function FormField({ label, htmlFor, error, children }: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
