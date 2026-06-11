interface TopBarProps {
  workerUrl: string;
  onDisconnect: () => void;
  onToggleTheme: () => void;
  onToggleEditing: () => void;
  editing: boolean;
  theme: "light" | "dark";
}

export const TopBar = ({
  workerUrl,
  onDisconnect,
  onToggleTheme,
  onToggleEditing,
  editing,
  theme
}: TopBarProps) => {
  return (
    <header className="glass-panel sticky top-2 z-30 mb-2 flex w-full items-center justify-between rounded-2xl px-2.5 py-2 backdrop-blur-xl">
      <div className="min-w-0">
        <p className="font-display truncate text-base font-semibold text-white">ResLink</p>
        <p className="truncate text-[11px] text-slate-300">Backend: {workerUrl}</p>
      </div>

      <div className="ml-2 flex items-center gap-2">
        <button
          type="button"
          aria-label={theme === "dark" ? "Attiva tema chiaro" : "Attiva tema scuro"}
          title={theme === "dark" ? "Tema chiaro" : "Tema scuro"}
          className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-surface-800/70 text-slate-100"
          onClick={onToggleTheme}
        >
          <i
            className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"} text-[12px]`}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          aria-label={editing ? "Fine modifica" : "Modalita modifica"}
          title={editing ? "Fine" : "Modifica"}
          className="grid h-8 w-8 place-items-center rounded-xl border border-cyan-300/35 bg-cyan-400/10 text-cyan-200"
          onClick={onToggleEditing}
        >
          <i
            className={`fa-solid ${editing ? "fa-check" : "fa-pen-to-square"} text-[12px]`}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-1.5 text-[11px] font-semibold text-rose-200"
          onClick={onDisconnect}
        >
          <i className="fa-solid fa-link-slash text-[11px]" aria-hidden="true" />
          <span>Scollega</span>
        </button>
      </div>
    </header>
  );
};
