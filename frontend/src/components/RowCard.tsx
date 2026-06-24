import { CSS } from "@dnd-kit/utilities";
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { LinkRow } from "../types";
import { Tile } from "./Tile";

interface RowCardProps {
  row: LinkRow;
  editing: boolean;
  onEditRowPrimary: (rowId: string) => void;
  onDeleteRow: (rowId: string) => void;
  onAddSublink: (rowId: string) => void;
  onEditSublink: (rowId: string, sublinkId: string) => void;
  onDeleteSublink: (rowId: string, sublinkId: string) => void;
}

export const RowCard = ({
  row,
  editing,
  onEditRowPrimary,
  onDeleteRow,
  onAddSublink,
  onEditSublink,
  onDeleteSublink
}: RowCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: row.id,
    disabled: !editing,
    data: {
      kind: "row",
      rowId: row.id
    }
  });

  return (
    <section
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition
      }}
      className="py-0"
    >
      <div className={isDragging ? "opacity-60" : "opacity-100"}>
        <div className="flex items-start gap-1 overflow-x-auto px-0 pb-1 pt-0.5 row-lane-scroll">
          {editing ? (
            <button
              type="button"
              className="mt-6 grid h-7 min-w-7 place-items-center rounded-full border border-white/15 bg-surface-800/80 text-[9px] font-semibold text-slate-200"
              aria-label="Sposta riga"
              {...attributes}
              {...listeners}
            >
              ::
            </button>
          ) : null}

          <div className="relative flex items-start gap-1 pr-0.5">
            {row.sublinks.length > 0 || editing ? (
              <div className="pointer-events-none absolute left-[62px] right-[16px] top-[34px] h-[2px] rounded-full bg-slate-800/45 dark:bg-cyan-200/35" />
            ) : null}

            <Tile
              title={row.primary.title}
              imageUrl={row.primary.imageUrl}
              href={row.primary.url}
              size="primary"
              editing={editing}
              onEdit={() => onEditRowPrimary(row.id)}
              onDelete={() => onDeleteRow(row.id)}
            />

            <SortableContext
              items={row.sublinks.map((item) => item.id)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex items-start gap-1 pr-0.5">
                {row.sublinks.map((sublink) => (
                  <SublinkSortableTile
                    key={sublink.id}
                    rowId={row.id}
                    id={sublink.id}
                    title={sublink.title}
                    imageUrl={sublink.imageUrl}
                    href={sublink.url}
                    editing={editing}
                    onEdit={() => onEditSublink(row.id, sublink.id)}
                    onDelete={() => onDeleteSublink(row.id, sublink.id)}
                  />
                ))}
                {editing ? (
                  <button
                    type="button"
                    className="relative mt-0.5 grid h-[68px] min-w-[68px] place-items-center rounded-[1.05rem] border border-dashed border-white/25 bg-surface-800 text-[10px] font-semibold text-slate-200"
                    onClick={() => onAddSublink(row.id)}
                  >
                    + Nuovo
                  </button>
                ) : null}
              </div>
            </SortableContext>
          </div>
        </div>
      </div>
    </section>
  );
};

interface SublinkSortableTileProps {
  rowId: string;
  id: string;
  title: string;
  imageUrl: string;
  href: string;
  editing: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const SublinkSortableTile = ({
  rowId,
  id,
  title,
  imageUrl,
  href,
  editing,
  onEdit,
  onDelete
}: SublinkSortableTileProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id,
    disabled: !editing,
    data: {
      kind: "sublink",
      rowId
    }
  });

  const dragBindings = editing ? { ...attributes, ...listeners } : {};

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "opacity-65" : "opacity-100"}
    >
      <div {...dragBindings}>
        <Tile
          title={title}
          imageUrl={imageUrl}
          href={href}
          size="sub"
          editing={editing}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};
