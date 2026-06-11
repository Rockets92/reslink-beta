import { useCallback, useEffect, useMemo, useState } from "react";
import { HomeScreen } from "./components/HomeScreen";
import { OnboardingCard } from "./components/OnboardingCard";
import { RowEditModal } from "./components/RowEditModal";
import { SublinkEditModal } from "./components/SublinkEditModal";
import { TopBar } from "./components/TopBar";
import { useTheme } from "./hooks/useTheme";
import { DEMO_WORKER_URL, workerApi } from "./lib/api";
import { DEFAULT_IMAGE_PLACEHOLDER } from "./lib/constants";
import { clearDeviceConfig, loadDeviceConfig, saveDeviceConfig } from "./lib/deviceConfig";
import { sortedByPosition } from "./lib/utils";
import type {
  LinkItem,
  LinkRow,
  SaveRowInput,
  SaveSublinkInput,
  WorkerBootstrapResponse
} from "./types";

type RowModalState =
  | { kind: "closed" }
  | { kind: "new" }
  | { kind: "edit"; rowId: string };

type SublinkModalState =
  | { kind: "closed" }
  | { kind: "new"; rowId: string }
  | { kind: "edit"; rowId: string; sublinkId: string };

const findRow = (rows: LinkRow[], rowId: string): LinkRow | undefined => rows.find((row) => row.id === rowId);

const findSublink = (rows: LinkRow[], rowId: string, sublinkId: string): LinkItem | undefined => {
  const row = findRow(rows, rowId);
  return row?.sublinks.find((item) => item.id === sublinkId);
};

const App = () => {
  const [workerUrl, setWorkerUrl] = useState<string | null>(null);
  const [bootstrap, setBootstrap] = useState<WorkerBootstrapResponse | null>(null);
  const [rows, setRows] = useState<LinkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectPending, setConnectPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [rowModal, setRowModal] = useState<RowModalState>({ kind: "closed" });
  const [sublinkModal, setSublinkModal] = useState<SublinkModalState>({ kind: "closed" });
  const { theme, toggleTheme } = useTheme();

  const refreshLinks = useCallback(async (url: string) => {
    const payload = await workerApi.listLinks(url);
    setRows(sortedByPosition(payload.rows).map((row) => ({ ...row, sublinks: sortedByPosition(row.sublinks) })));
  }, []);

  const connect = useCallback(
    async (url: string) => {
      setConnectPending(true);
      setError(null);

      try {
        const boot = await workerApi.bootstrap(url);
        await refreshLinks(url);
        saveDeviceConfig(url);
        setWorkerUrl(url);
        setBootstrap(boot);
      } finally {
        setConnectPending(false);
      }
    },
    [refreshLinks]
  );

  useEffect(() => {
    const init = async () => {
      const stored = loadDeviceConfig();
      if (!stored) {
        setLoading(false);
        return;
      }

      try {
        await connect(stored.workerUrl);
      } catch {
        clearDeviceConfig();
        setError("La configurazione salvata non e piu valida. Inserisci di nuovo il tuo Worker.");
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, [connect]);

  const ensureWorkerUrl = (): string => {
    if (!workerUrl) {
      throw new Error("Worker non collegato");
    }
    return workerUrl;
  };

  const upsertRow = (updated: LinkRow) => {
    setRows((current) => {
      const exists = current.some((item) => item.id === updated.id);
      const next = exists ? current.map((item) => (item.id === updated.id ? updated : item)) : [...current, updated];
      return sortedByPosition(next).map((row) => ({ ...row, sublinks: sortedByPosition(row.sublinks) }));
    });
  };

  const handleReorderRows = async (orderedIds: string[]) => {
    const url = ensureWorkerUrl();
    setRows((current) =>
      orderedIds
        .map((id, index) => {
          const row = current.find((item) => item.id === id);
          return row ? { ...row, position: index } : null;
        })
        .filter(Boolean) as LinkRow[]
    );
    await workerApi.reorder(url, { rowOrder: orderedIds });
  };

  const handleReorderSublinks = async (rowId: string, orderedIds: string[]) => {
    const url = ensureWorkerUrl();
    setRows((current) =>
      current.map((row) => {
        if (row.id !== rowId) {
          return row;
        }

        const mapped = orderedIds
          .map((id, index) => {
            const sub = row.sublinks.find((item) => item.id === id);
            return sub ? { ...sub, position: index } : null;
          })
          .filter(Boolean) as LinkItem[];

        return {
          ...row,
          sublinks: mapped
        };
      })
    );
    await workerApi.reorder(url, {
      sublinkOrder: {
        rowId,
        orderedIds
      }
    });
  };

  const handleSaveRow = async (input: {
    rowId?: string;
    rowTitle: string;
    primaryTitle: string;
    primaryUrl: string;
    primaryImageUrl: string;
  }) => {
    const url = ensureWorkerUrl();

    const payload: SaveRowInput = {
      title: input.rowTitle,
      primary: {
        title: input.primaryTitle,
        url: input.primaryUrl,
        imageUrl: input.primaryImageUrl
      },
      ...(input.rowId ? { id: input.rowId } : {})
    };

    const result = await workerApi.saveRow(url, payload);
    upsertRow(result.row);
  };

  const handleSaveSublink = async (input: {
    rowId: string;
    id?: string;
    title: string;
    url: string;
    imageUrl: string;
  }) => {
    const url = ensureWorkerUrl();
    const payload: SaveSublinkInput = {
      rowId: input.rowId,
      title: input.title,
      url: input.url,
      imageUrl: input.imageUrl,
      ...(input.id ? { id: input.id } : {})
    };

    const result = await workerApi.saveSublink(url, payload);
    upsertRow(result.row);
  };

  const handleDeleteRow = async (rowId: string) => {
    const url = ensureWorkerUrl();
    await workerApi.deleteRow(url, rowId);
    setRows((current) => current.filter((row) => row.id !== rowId));
  };

  const handleDeleteSublink = async (rowId: string, sublinkId: string) => {
    const url = ensureWorkerUrl();
    const result = await workerApi.deleteSublink(url, rowId, sublinkId);
    upsertRow(result.row);
  };

  const handleUploadImage = async (file: File): Promise<string> => {
    const url = ensureWorkerUrl();
    const result = await workerApi.uploadImage(url, file);
    return result.url;
  };

  const rowModalValues = useMemo(() => {
    if (rowModal.kind === "edit") {
      const row = findRow(rows, rowModal.rowId);
      if (row) {
        return {
          rowId: row.id,
          rowTitle: row.title,
          primaryTitle: row.primary.title,
          primaryUrl: row.primary.url,
          primaryImageUrl: row.primary.imageUrl
        };
      }
    }

    return {
      rowId: undefined,
      rowTitle: "",
      primaryTitle: "",
      primaryUrl: "https://",
      primaryImageUrl: DEFAULT_IMAGE_PLACEHOLDER
    };
  }, [rowModal, rows]);

  const sublinkModalValues = useMemo(() => {
    if (sublinkModal.kind === "edit") {
      const found = findSublink(rows, sublinkModal.rowId, sublinkModal.sublinkId);
      if (found) {
        return {
          rowId: sublinkModal.rowId,
          id: found.id,
          title: found.title,
          url: found.url,
          imageUrl: found.imageUrl
        };
      }
    }

    return {
      rowId: sublinkModal.kind === "new" ? sublinkModal.rowId : "",
      id: undefined,
      title: "",
      url: "https://",
      imageUrl: DEFAULT_IMAGE_PLACEHOLDER
    };
  }, [rows, sublinkModal]);

  if (loading) {
    return (
      <div className="mx-auto grid min-h-screen w-full max-w-md place-items-center px-5 text-slate-200">
        <p className="animate-pulse text-sm">Caricamento configurazione dispositivo...</p>
      </div>
    );
  }

  if (!workerUrl || !bootstrap) {
    return (
      <div className="min-h-screen px-3 pb-safe pt-9 sm:px-4">
        <OnboardingCard
          pending={connectPending}
          onConnect={async (url) => {
            await connect(url);
          }}
          onConnectDemo={async () => {
            await connect(DEMO_WORKER_URL);
          }}
        />
        {error ? <p className="mx-auto mt-3 max-w-md text-sm text-rose-300">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="min-h-screen px-1.5 pb-safe pt-2 sm:px-2 sm:pt-3">
      <TopBar
        workerUrl={workerUrl}
        onDisconnect={() => {
          clearDeviceConfig();
          setWorkerUrl(null);
          setBootstrap(null);
          setRows([]);
          setEditing(false);
        }}
        onToggleTheme={toggleTheme}
        onToggleEditing={() => setEditing((current) => !current)}
        editing={editing}
        theme={theme}
      />

      {error ? <p className="px-1 pb-2 text-[11px] font-medium text-rose-300">{error}</p> : null}

      <HomeScreen
        rows={rows}
        editing={editing}
        onAddRow={() => setRowModal({ kind: "new" })}
        onReorderRows={(orderedIds) => {
          void handleReorderRows(orderedIds).catch((cause) => {
            setError(cause instanceof Error ? cause.message : "Riordino righe non riuscito");
          });
        }}
        onReorderSublinks={(rowId, orderedIds) => {
          void handleReorderSublinks(rowId, orderedIds).catch((cause) => {
            setError(cause instanceof Error ? cause.message : "Riordino sottolink non riuscito");
          });
        }}
        onEditRowPrimary={(rowId) => setRowModal({ kind: "edit", rowId })}
        onDeleteRow={(rowId) => {
          void handleDeleteRow(rowId).catch((cause) => {
            setError(cause instanceof Error ? cause.message : "Eliminazione riga non riuscita");
          });
        }}
        onAddSublink={(rowId) => setSublinkModal({ kind: "new", rowId })}
        onEditSublink={(rowId, sublinkId) => setSublinkModal({ kind: "edit", rowId, sublinkId })}
        onDeleteSublink={(rowId, sublinkId) => {
          void handleDeleteSublink(rowId, sublinkId).catch((cause) => {
            setError(cause instanceof Error ? cause.message : "Eliminazione sottolink non riuscita");
          });
        }}
      />

      <RowEditModal
        open={rowModal.kind !== "closed"}
        heading={rowModal.kind === "edit" ? "Modifica riga" : "Nuova riga"}
        initialValues={{
          rowTitle: rowModalValues.rowTitle,
          primaryTitle: rowModalValues.primaryTitle,
          primaryUrl: rowModalValues.primaryUrl,
          primaryImageUrl: rowModalValues.primaryImageUrl
        }}
        onUploadImage={handleUploadImage}
        onClose={() => setRowModal({ kind: "closed" })}
        onSubmit={async (values) => {
          await handleSaveRow({
            rowTitle: values.rowTitle,
            primaryTitle: values.primaryTitle,
            primaryUrl: values.primaryUrl,
            primaryImageUrl: values.primaryImageUrl,
            ...(rowModalValues.rowId ? { rowId: rowModalValues.rowId } : {})
          });
        }}
      />

      <SublinkEditModal
        open={sublinkModal.kind !== "closed"}
        heading={sublinkModal.kind === "edit" ? "Modifica sottolink" : "Nuovo sottolink"}
        initialValues={{
          title: sublinkModalValues.title,
          url: sublinkModalValues.url,
          imageUrl: sublinkModalValues.imageUrl
        }}
        onUploadImage={handleUploadImage}
        onClose={() => setSublinkModal({ kind: "closed" })}
        onSubmit={async (values) => {
          await handleSaveSublink({
            rowId: sublinkModalValues.rowId,
            title: values.title,
            url: values.url,
            imageUrl: values.imageUrl,
            ...(sublinkModalValues.id ? { id: sublinkModalValues.id } : {})
          });
        }}
      />
    </div>
  );
};

export default App;
