'use client';

import { useState } from 'react';
import { Loader2, X, Upload, ImageIcon } from 'lucide-react';
import { uploadImage } from '@/lib/admin/upload';
import { apiErrorMessage } from '@/lib/admin/api';

export type FieldType =
  | 'text'
  | 'email'
  | 'url'
  | 'textarea'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'image'
  | 'tags'
  | 'json';

export interface FieldDef {
  name: string;
  label: string;
  type?: FieldType;
  options?: (string | { value: string; label: string })[];
  placeholder?: string;
  required?: boolean;
  help?: string;
  /** Value used when creating (no initial record present). */
  default?: unknown;
  /** Span both columns in the grid. */
  fullWidth?: boolean;
}

type Values = Record<string, unknown>;

function normalizeOptions(options?: FieldDef['options']) {
  return (options ?? []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
}

const inputCls =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20';

/**
 * Config-driven create/edit form rendered as a right-hand slide-over. Given a
 * list of field definitions it renders the appropriate inputs (text, textarea,
 * number, select, checkbox, image upload, tag list) and calls `onSubmit` with a
 * clean values object. Used by ContentTable for every content module.
 */
export function EntityForm({
  title,
  fields,
  initial,
  submitLabel = 'Save',
  onSubmit,
  onClose,
}: {
  title: string;
  fields: FieldDef[];
  initial?: Values;
  submitLabel?: string;
  onSubmit: (values: Values) => Promise<void>;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Values>(() => {
    const seed: Values = {};
    for (const f of fields) {
      // Fall back to the field's `default` only when creating (no initial record).
      const v = initial?.[f.name] ?? (initial ? undefined : f.default);
      if (f.type === 'checkbox') seed[f.name] = Boolean(v);
      else if (f.type === 'tags') seed[f.name] = Array.isArray(v) ? v : v ? [v] : [];
      else if (f.type === 'json') seed[f.name] = v == null ? '' : JSON.stringify(v, null, 2);
      else seed[f.name] = v ?? '';
    }
    return seed;
  });
  const [uploading, setUploading] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (name: string, v: unknown) => setValues((p) => ({ ...p, [name]: v }));

  async function handleFile(name: string, file: File) {
    setUploading(name);
    setError(null);
    try {
      const asset = await uploadImage(file, { folder: 'content' });
      set(name, asset.url);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setUploading(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    // Basic required-field validation.
    for (const f of fields) {
      if (!f.required) continue;
      const v = values[f.name];
      const empty = f.type === 'tags' ? !(Array.isArray(v) && v.length) : v === '' || v == null;
      if (empty) {
        setError(`${f.label} is required`);
        return;
      }
    }
    // Coerce numbers + parse JSON fields.
    const payload: Values = {};
    for (const f of fields) {
      let v = values[f.name];
      if (f.type === 'number') v = v === '' || v == null ? undefined : Number(v);
      if (f.type === 'json') {
        const raw = String(v ?? '').trim();
        if (!raw) {
          v = undefined;
        } else {
          try {
            v = JSON.parse(raw);
          } catch {
            setError(`${f.label} must be valid JSON`);
            return;
          }
        }
      }
      if (v !== undefined) payload[f.name] = v;
    }
    setSaving(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
            {fields.map((f) => {
              const type = f.type ?? 'text';
              const wrapCls = f.fullWidth || ['textarea', 'image', 'tags', 'json'].includes(type) ? 'sm:col-span-2' : '';
              return (
                <div key={f.name} className={wrapCls}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {f.label}
                    {f.required && <span className="text-rose-500"> *</span>}
                  </label>

                  {type === 'textarea' && (
                    <textarea
                      rows={5}
                      className={inputCls}
                      placeholder={f.placeholder}
                      value={String(values[f.name] ?? '')}
                      onChange={(e) => set(f.name, e.target.value)}
                    />
                  )}

                  {type === 'json' && (
                    <textarea
                      rows={6}
                      spellCheck={false}
                      className={`${inputCls} font-mono text-xs`}
                      placeholder={f.placeholder ?? '[ { "title": "…", "description": "…" } ]'}
                      value={String(values[f.name] ?? '')}
                      onChange={(e) => set(f.name, e.target.value)}
                    />
                  )}

                  {type === 'select' && (
                    <select
                      className={inputCls}
                      value={String(values[f.name] ?? '')}
                      onChange={(e) => set(f.name, e.target.value)}
                    >
                      <option value="">Select…</option>
                      {normalizeOptions(f.options).map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {type === 'checkbox' && (
                    <label className="mt-1 inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 accent-brand-500"
                        checked={Boolean(values[f.name])}
                        onChange={(e) => set(f.name, e.target.checked)}
                      />
                      <span className="text-sm text-slate-600">{f.placeholder ?? 'Enabled'}</span>
                    </label>
                  )}

                  {type === 'image' && (
                    <div className="flex items-center gap-3">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {values[f.name] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={String(values[f.name])} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-slate-300" />
                        )}
                      </div>
                      <div className="flex-1">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                          {uploading === f.name ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                          {uploading === f.name ? 'Uploading…' : 'Upload image'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => e.target.files?.[0] && handleFile(f.name, e.target.files[0])}
                          />
                        </label>
                        <input
                          className={`${inputCls} mt-2`}
                          placeholder="…or paste an image URL"
                          value={String(values[f.name] ?? '')}
                          onChange={(e) => set(f.name, e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {type === 'tags' && (
                    <TagsInput
                      value={(values[f.name] as string[]) ?? []}
                      onChange={(v) => set(f.name, v)}
                      placeholder={f.placeholder}
                    />
                  )}

                  {['text', 'email', 'url', 'number'].includes(type) && (
                    <input
                      type={type === 'number' ? 'number' : type === 'email' ? 'email' : 'text'}
                      className={inputCls}
                      placeholder={f.placeholder}
                      value={String(values[f.name] ?? '')}
                      onChange={(e) => set(f.name, e.target.value)}
                    />
                  )}

                  {f.help && <p className="mt-1 text-xs text-slate-400">{f.help}</p>}
                </div>
              );
            })}
          </div>

          {error && (
            <p className="mx-6 mb-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-admin-primary px-5 py-2 text-sm font-medium text-white hover:bg-admin-primaryDark disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Simple tag/list editor: type + Enter to add, click × to remove. */
function TagsInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const t = draft.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft('');
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {value.map((t, i) => (
          <span key={`${t}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700">
            {t}
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-brand-400 hover:text-brand-700">
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        className={`${inputCls} mt-2`}
        placeholder={placeholder ?? 'Type and press Enter to add'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
    </div>
  );
}
