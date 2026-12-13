export default function Field({ label, value, onChange, multiline = false, type = 'text' }) {
  const classes = 'mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 text-base text-[var(--ink)] outline-none transition focus:border-[var(--orange)] focus:ring-2 focus:ring-[var(--orange)]/15 sm:text-sm';
  return <label className="block text-sm font-semibold text-[var(--ink)]">{label}{multiline ? <textarea rows={3} className={classes} value={value ?? ''} onChange={(event) => onChange(event.target.value)} /> : <input type={type} className={classes} value={value ?? ''} onChange={(event) => onChange(event.target.value)} />}</label>;
}
