interface InputProps {
  label: string;
  name: string;
  type?: "text" | "number" | "date" | "datetime-local" | "email" | "tel";
  value: string | number;
  onChange: (valor: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export function Input({ label, name, type = "text", value, onChange, placeholder, error, disabled }: InputProps) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        className={`form-control ${error ? "is-invalid" : ""}`}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
