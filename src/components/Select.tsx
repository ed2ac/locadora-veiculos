export interface Opcao {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: Opcao[];
  onChange: (valor: string) => void;
  placeholder?: string; // texto da primeira opção vazia
  error?: string;
}

export function Select({ label, name, value, options, onChange, placeholder = "Selecione...", error }: SelectProps) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <select id={name} name={name} className={`form-select ${error ? "is-invalid" : ""}`} value={value}
        onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
