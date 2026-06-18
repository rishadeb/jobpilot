type ProfileSelectProps = {
  label: string;
  name: string;
  defaultValue: string;
  options: readonly {
    value: string;
    label: string;
  }[];
  placeholder?: string;
};

export function ProfileSelect({
  label,
  name,
  defaultValue,
  options,
  placeholder,
}: ProfileSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
