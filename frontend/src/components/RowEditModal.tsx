import { FormEvent, useEffect, useState } from "react";

interface RowEditValues {
  rowTitle: string;
  primaryTitle: string;
  primaryUrl: string;
  primaryImageUrl: string;
}

interface RowEditModalProps {
  open: boolean;
  heading: string;
  initialValues: RowEditValues;
  onClose: () => void;
  onSubmit: (values: RowEditValues) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}

export const RowEditModal = ({
  open,
  heading,
  initialValues,
  onClose,
  onSubmit,
  onUploadImage
}: RowEditModalProps) => {
  const [values, setValues] = useState<RowEditValues>(initialValues);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setValues(initialValues);
    setError(null);
  }, [initialValues, open]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);

    try {
      await onSubmit(values);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Errore durante il salvataggio");
    } finally {
      setPending(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploading(true);
    try {
      const uploadedUrl = await onUploadImage(file);
      setValues((current) => ({ ...current, primaryImageUrl: uploadedUrl }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload immagine non riuscito");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 pb-safe sm:items-center">
      <section className="w-full max-w-lg rounded-[1.7rem] border border-white/10 bg-surface-900 p-5 shadow-panel">
        <h2 className="font-display text-lg font-semibold text-white">{heading}</h2>

        <form className="mt-4 grid gap-3" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">Titolo riga</span>
            <input
              value={values.rowTitle}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  rowTitle: event.target.value
                }))
              }
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">Titolo link principale</span>
            <input
              value={values.primaryTitle}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  primaryTitle: event.target.value
                }))
              }
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">URL link principale</span>
            <input
              value={values.primaryUrl}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  primaryUrl: event.target.value
                }))
              }
              type="url"
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">
              URL immagine principale (opzionale)
            </span>
            <input
              value={values.primaryImageUrl}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  primaryImageUrl: event.target.value
                }))
              }
              type="url"
              placeholder="Lascia vuoto per un'icona generata"
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200">
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            {uploading ? "Caricamento immagine..." : "Carica immagine dal dispositivo"}
          </label>

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/10 bg-surface-800 py-2 text-sm font-semibold text-slate-200"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={pending || uploading}
              className="flex-1 rounded-xl bg-gradient-to-r from-accent-500 to-accent-400 py-2 text-sm font-semibold text-surface-950"
            >
              {pending ? "Salvataggio..." : "Salva"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
