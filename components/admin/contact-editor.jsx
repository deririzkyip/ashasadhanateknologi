import Field from './field';

export default function ContactEditor({ content, onChange }) {
  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">07 / KONTAK</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Informasi kontak</h3>
      </div>
      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <Field label="Label seksi" value={content.contactLabel} onChange={(value) => onChange('contactLabel', value)} />
        <Field label="Judul bagian" value={content.contactTitle} onChange={(value) => onChange('contactTitle', value)} />
        <Field label="Deskripsi" multiline value={content.contactText} onChange={(value) => onChange('contactText', value)} />
        <Field label="Teks tombol CTA" value={content.contactCta} onChange={(value) => onChange('contactCta', value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Label email" value={content.emailLabel} onChange={(value) => onChange('emailLabel', value)} />
          <Field label="Email" type="email" value={content.email} onChange={(value) => onChange('email', value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Label telepon" value={content.phoneLabel} onChange={(value) => onChange('phoneLabel', value)} />
          <Field label="Telepon" value={content.phone} onChange={(value) => onChange('phone', value)} />
        </div>
      </div>
    </section>
  );
}
