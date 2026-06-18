type ProfileFieldProps = {
  label: string;
  name: string;
  type?: "text" | "email" | "number" | "month";
  defaultValue?: string | number;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

export function ProfileField({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  disabled = false,
  required = false,
}: ProfileFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </span>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:text-text-secondary"
      />
    </label>
  );
}
