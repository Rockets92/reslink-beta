interface StatusBannerProps {
  message: string;
  kind: "warning" | "error" | "info";
}

export const StatusBanner = ({ message, kind }: StatusBannerProps) => {
  const styleByKind: Record<StatusBannerProps["kind"], string> = {
    info: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
    warning: "border-amber-300/30 bg-amber-300/10 text-amber-100",
    error: "border-rose-300/30 bg-rose-300/10 text-rose-100"
  };

  return (
    <p className={`mb-3 rounded-xl border px-3 py-2 text-xs font-medium ${styleByKind[kind]}`}>
      {message}
    </p>
  );
};
