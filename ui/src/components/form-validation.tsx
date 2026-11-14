import type { ComponentProps } from "preact";
import type { UseFormRegisterReturn } from "react-hook-form";

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  help?: string;
  registration: UseFormRegisterReturn;
} & (
  | ({ as?: "input" } & ComponentProps<"input">)
  | ({ as: "textarea" } & ComponentProps<"textarea">)
);

export function FormField({
  id,
  label,
  error,
  help,
  registration,
  ...inputProps
}: FormFieldProps) {
  const describedBy =
    [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined;
  const controlProps = {
    ...registration,
    id,
    class: `form-control ${error ? "is-invalid" : ""}`,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
  };
  let control;
  if (inputProps.as === "textarea") {
    const { as, ...textareaProps } = inputProps;
    control = <textarea {...textareaProps} {...controlProps} />;
  } else {
    const { as, ...fieldProps } = inputProps;
    control = <input {...fieldProps} {...controlProps} />;
  }

  return (
    <div class="mb-3">
      <label class="form-label" for={id}>
        {label}
      </label>
      {control}
      {help && (
        <div id={`${id}-help`} class="form-text">
          {help}
        </div>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <div id={id} class="invalid-feedback" role="alert">
      {message}
    </div>
  ) : null;
}
