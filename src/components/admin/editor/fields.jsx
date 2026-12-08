export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[10px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

const base = "w-full rounded-lg border border-input bg-card px-2.5 py-2 text-[12px] outline-none focus:border-foreground";

export function TextInput({ className = "", ...props }) {
  return <input {...props} className={`${base} ${className}`} />;
}

export function TextArea({ className = "", rows = 6, ...props }) {
  return <textarea rows={rows} {...props} className={`${base} ${className}`} />;
}

export function Select({ className = "", children, ...props }) {
  return (
    <select {...props} className={`${base} ${className}`}>
      {children}
    </select>
  );
}