import { FormEvent, useMemo, useState } from "react";
import { workerUrlSchema } from "../lib/schemas";
import { normalizeWorkerUrl } from "../lib/utils";

interface OnboardingCardProps {
  pending?: boolean;
  onConnect: (workerUrl: string) => Promise<void>;
  onConnectDemo?: () => Promise<void>;
}

export const OnboardingCard = ({ onConnect, onConnectDemo, pending = false }: OnboardingCardProps) => {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demoPending, setDemoPending] = useState(false);

  const submitLabel = useMemo(() => (pending ? "Connessione in corso..." : "Collega Worker"), [pending]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = workerUrlSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message ?? "URL non valido");
      return;
    }

    const normalized = normalizeWorkerUrl(parsed.data);

    try {
      setError(null);
      await onConnect(normalized);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Connessione non riuscita");
    }
  };

  const handleDemoConnect = async () => {
    if (!onConnectDemo) {
      return;
    }

    setDemoPending(true);
    try {
      setError(null);
      await onConnectDemo();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Attivazione demo non riuscita");
    } finally {
      setDemoPending(false);
    }
  };

  return (
    <section className="glass-panel mx-auto mt-10 w-full max-w-md animate-fade-up rounded-premium p-6 sm:p-7">
      <h1 className="font-display text-2xl font-semibold text-white">Collega il tuo Worker</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-200">
        Incolla l'URL del tuo Worker Cloudflare personale. Il dispositivo usera quel backend per caricare e salvare i tuoi link.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            URL Worker personale
          </span>
          <input
            type="url"
            className="w-full rounded-2xl border border-white/10 bg-surface-800/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-accent-500"
            placeholder="https://nome-worker.tuo-subdomain.workers.dev"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            inputMode="url"
            required
          />
        </label>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <button
          type="submit"
          className="w-full rounded-2xl bg-gradient-to-r from-accent-500 to-accent-400 px-4 py-3 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition active:scale-[0.99] disabled:opacity-70"
          disabled={pending || demoPending}
        >
          {submitLabel}
        </button>

        {onConnectDemo ? (
          <button
            type="button"
            className="w-full rounded-2xl border border-white/15 bg-surface-800/80 px-4 py-3 text-sm font-semibold text-slate-100 transition active:scale-[0.99] disabled:opacity-70"
            disabled={pending || demoPending}
            onClick={() => {
              void handleDemoConnect();
            }}
          >
            {demoPending ? "Apertura demo..." : "Prova demo locale adesso"}
          </button>
        ) : null}
      </form>

      <ol className="mt-6 space-y-2 text-xs text-slate-300">
        <li>1. Crea un Worker dal dashboard Cloudflare.</li>
        <li>2. Incolla lo script pronto che trovi in documentazione.</li>
        <li>3. Salva, fai deploy e copia l'URL pubblico.</li>
      </ol>
    </section>
  );
};
