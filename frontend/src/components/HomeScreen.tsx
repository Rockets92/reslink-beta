import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { LinkRow } from "../types";
import { RowCard } from "./RowCard";

interface HomeScreenProps {
  rows: LinkRow[];
  editing: boolean;
  onAddRow: () => void;
  onReorderRows: (orderedIds: string[]) => void;
  onReorderSublinks: (rowId: string, orderedIds: string[]) => void;
  onEditRowPrimary: (rowId: string) => void;
  onDeleteRow: (rowId: string) => void;
  onAddSublink: (rowId: string) => void;
  onEditSublink: (rowId: string, sublinkId: string) => void;
  onDeleteSublink: (rowId: string, sublinkId: string) => void;
}

export const HomeScreen = ({
  rows,
  editing,
  onAddRow,
  onReorderRows,
  onReorderSublinks,
  onEditRowPrimary,
  onDeleteRow,
  onAddSublink,
  onEditSublink,
  onDeleteSublink
}: HomeScreenProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 }
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 110, tolerance: 7 }
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) {
      return;
    }

    const activeKind = event.active.data.current?.kind;
    const overKind = event.over.data.current?.kind;

    if (activeKind === "row") {
      const ids = rows.map((row) => row.id);
      const activeRowId = String(event.active.id);

      let targetRowId: string | null = null;
      const dataRowId = event.over.data.current?.rowId;

      if (typeof dataRowId === "string") {
        targetRowId = dataRowId;
      } else {
        const overId = String(event.over.id);
        if (ids.includes(overId)) {
          targetRowId = overId;
        } else {
          const containerRow = rows.find((row) =>
            row.sublinks.some((item) => item.id === overId)
          );
          targetRowId = containerRow?.id ?? null;
        }
      }

      if (!targetRowId) {
        return;
      }

      const oldIndex = ids.indexOf(activeRowId);
      const newIndex = ids.indexOf(targetRowId);
      if (oldIndex < 0 || newIndex < 0) {
        return;
      }

      onReorderRows(arrayMove(ids, oldIndex, newIndex));
      return;
    }

    if (activeKind !== "sublink" || overKind !== "sublink") {
      return;
    }

    const activeRowId = event.active.data.current?.rowId;
    const overRowId = event.over.data.current?.rowId;

    if (!activeRowId || !overRowId || activeRowId !== overRowId) {
      return;
    }

    const targetRow = rows.find((row) => row.id === activeRowId);
    if (!targetRow) {
      return;
    }

    const ids = targetRow.sublinks.map((item) => item.id);
    const oldIndex = ids.indexOf(String(event.active.id));
    const newIndex = ids.indexOf(String(event.over.id));

    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    onReorderSublinks(targetRow.id, arrayMove(ids, oldIndex, newIndex));
  };

  return (
    <main className="w-full pb-32">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={rows.map((row) => row.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-0">
            {rows.map((row) => (
              <div key={row.id}>
                <RowCard
                  row={row}
                  editing={editing}
                  onEditRowPrimary={onEditRowPrimary}
                  onDeleteRow={onDeleteRow}
                  onAddSublink={onAddSublink}
                  onEditSublink={onEditSublink}
                  onDeleteSublink={onDeleteSublink}
                />
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {editing ? (
        <button
          type="button"
          className="fixed bottom-6 left-1/2 z-40 w-[min(92vw,360px)] -translate-x-1/2 rounded-2xl border border-amber-200/35 bg-gradient-to-r from-glow-amber to-accent-500 px-5 py-3 text-sm font-semibold text-surface-950 shadow-lg shadow-amber-500/35"
          onClick={onAddRow}
        >
          + Aggiungi nuova riga
        </button>
      ) : null}
    </main>
  );
};
