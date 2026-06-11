import { FormEvent, useEffect, useState } from "react";

interface BaseModalProps {
  open: boolean;
  title: string;
  initialTitle?: string;
  initialUrl?: string;
  initialImageUrl?: string;
  rowId?: string;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    url: string;
    imageUrl: string;
    rowId?: string;
  }) => Promise<void>;
}

export const EditModal = ({
  open,
  title,
  initialTitle = "",
  initialUrl = "",
  initialImageUrl = "",
  rowId,
  onClose,
  onSubmit
}: BaseModalProps) => {
  const [label, setLabel] = useState(initialTitle);
  const [url, setUrl] = useState(initialUrl);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setLabel(initialTitle);
    setUrl(initialUrl);
    setImageUrl(initialImageUrl);
    setError(null);
  }, [initialImageUrl, initialTitle, initialUrl, open]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!label.trim() || !url.trim() || !imageUrl.trim()) {
      setError("Compila tutti i campi obbligatori");
      return;
    }

    setPending(true);
    try {
      const payload = {
        title: label.trim(),
        url: url.trim(),
        imageUrl: imageUrl.trim(),
        ...(rowId ? { rowId } : {})
      };

      await onSubmit(payload);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Errore nel salvataggio");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 pb-safe sm:items-center">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-surface-900 p-5 shadow-panel">
        <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">Titolo</span>
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">URL</span>
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              type="url"
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-300">URL immagine</span>
            <input
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              type="url"
              className="w-full rounded-xl border border-white/10 bg-surface-800 px-3 py-2 text-sm text-slate-100"
              required
            />
          </label>

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/10 bg-surface-800 py-2 text-sm font-semibold text-slate-200"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={pending}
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
