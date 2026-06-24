import clsx from "clsx";
import { useEffect, useState } from "react";
import { DEFAULT_ICON_BACKDROP } from "../lib/constants";
import { getInitial, pastelFromString, supportsTransparency } from "../lib/utils";

interface TileProps {
  title: string;
  imageUrl: string;
  href: string;
  size: "primary" | "sub";
  editing?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const Tile = ({
  title,
  imageUrl,
  href,
  size,
  editing = false,
  onEdit,
  onDelete
}: TileProps) => {
  const iconSizeClass = size === "primary" ? "h-[80px] w-[80px]" : "h-[68px] w-[68px]";

  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const hasImage = imageUrl.trim().length > 0 && !imageFailed;
  const palette = pastelFromString(title || imageUrl || "?");
  const initial = getInitial(title);

  const base = clsx(
    "group relative flex w-[80px] min-w-[80px] flex-col items-center gap-1 text-center",
    size === "sub" ? "w-[68px] min-w-[68px]" : ""
  );

  const imageClass = clsx(
    "h-full w-full rounded-[1.2rem] border border-white/10 object-cover shadow-tile transition duration-300",
    editing ? "opacity-85" : "group-active:scale-[0.98]"
  );

  const content = (
    <>
      <div className={clsx("relative", iconSizeClass)}>
        {hasImage ? (
          <img
            src={imageUrl}
            alt={title}
            className={imageClass}
            style={supportsTransparency(imageUrl) ? { backgroundColor: DEFAULT_ICON_BACKDROP } : undefined}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            role="img"
            aria-label={title}
            className={clsx(
              imageClass,
              "flex select-none items-center justify-center font-display font-bold leading-none"
            )}
            style={{ backgroundColor: palette.bg, color: palette.fg }}
          >
            <span className={size === "primary" ? "text-[34px]" : "text-[28px]"}>{initial}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 rounded-[1.2rem] bg-gradient-to-b from-white/18 via-transparent to-black/20" />

        {editing ? (
          <>
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Modifica ${title}`}
              className="absolute bottom-0 right-0 z-10 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-slate-900/92 text-slate-100 shadow-[0_5px_12px_rgba(0,0,0,0.38)] dark:border-slate-300/40 dark:bg-slate-100/95 dark:text-slate-900"
            >
              <i className="fa-solid fa-pencil text-[11px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Elimina ${title}`}
              className="absolute right-0 top-0 z-10 grid h-6 w-6 place-items-center rounded-full bg-rose-500/90 text-white"
            >
              <i className="fa-solid fa-xmark text-[11px]" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      <p
        className={clsx(
          "line-clamp-2 px-0.5 text-white",
          size === "primary" ? "text-[11px] font-semibold" : "text-[10px] font-medium"
        )}
      >
        {title}
      </p>
    </>
  );

  if (editing) {
    return <article className={base}>{content}</article>;
  }

  return (
    <a href={href} target="_blank" rel="noreferrer" className={base} aria-label={`Apri ${title}`}>
      {content}
    </a>
  );
};
