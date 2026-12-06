import Field from './field';

export default function AboutEditor({ content, onChange }) {
  const stats = Array.isArray(content.aboutStats) && content.aboutStats.length > 0
    ? content.aboutStats
    : [
        { value: '01', label: 'Strategy first' },
        { value: '∞', label: 'Built to evolve' },
        { value: '100%', label: 'Made for you' },
      ];

  function updateStat(index, key, value) {
    const next = stats.map((item, i) => (i === index ? { ...item, [key]: value } : item));
    onChange('aboutStats', next);
  }

  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">03 / TENTANG KAMI</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Konten tentang kami</h3>
      </div>
      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <Field label="Label seksi" value={content.aboutLabel} onChange={(value) => onChange('aboutLabel', value)} />
        <Field label="Judul bagian" value={content.aboutTitle} onChange={(value) => onChange('aboutTitle', value)} />
        <Field label="Deskripsi" multiline value={content.aboutText} onChange={(value) => onChange('aboutText', value)} />
      </div>
      <div className="space-y-3 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-xs font-extrabold tracking-[.12em] text-[var(--muted)]">SOROTAN / STATISTIK</p>
        {stats.map((stat, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[140px_1fr]">
            <Field label={`Angka ${index + 1}`} value={stat.value} onChange={(value) => updateStat(index, 'value', value)} />
            <Field label={`Keterangan ${index + 1}`} value={stat.label} onChange={(value) => updateStat(index, 'label', value)} />
          </div>
        ))}
      </div>
    </section>
  );
}
