import type {
  LinkRow,
  LinksPayload,
  SaveRowInput,
  SaveSublinkInput,
  WorkerBootstrapResponse
} from "../types";

interface ReorderPayload {
  rowOrder?: string[];
  sublinkOrder?: {
    rowId: string;
    orderedIds: string[];
  };
}

interface DemoState {
  updatedAt: string;
  rows: LinkRow[];
}

const DEMO_STATE_KEY = "reslink.demo.state.v1";
const MAX_DEMO_UPLOAD_BYTES = 450 * 1024;

const nowIso = (): string => new Date().toISOString();

const uid = (prefix: string): string => `${prefix}_${crypto.randomUUID()}`;

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const createDefaultState = (): DemoState => ({
  updatedAt: nowIso(),
  rows: [
    {
      id: "row_produttivita",
      title: "Produttivita",
      position: 0,
      primary: {
        id: "main_notion",
        title: "Notion",
        url: "https://www.notion.so/",
        imageUrl:
          "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=500&q=80",
        position: 0
      },
      sublinks: [
        {
          id: "sub_drive",
          title: "Google Drive",
          url: "https://drive.google.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1484417894907-623942c8ee29?auto=format&fit=crop&w=500&q=80",
          position: 0
        },
        {
          id: "sub_calendar",
          title: "Calendario",
          url: "https://calendar.google.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1461360228754-6e81c478b882?auto=format&fit=crop&w=500&q=80",
          position: 1
        }
      ]
    },
    {
      id: "row_media",
      title: "Media",
      position: 1,
      primary: {
        id: "main_youtube",
        title: "YouTube",
        url: "https://www.youtube.com/",
        imageUrl:
          "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=500&q=80",
        position: 0
      },
      sublinks: [
        {
          id: "sub_spotify",
          title: "Spotify",
          url: "https://open.spotify.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=500&q=80",
          position: 0
        },
        {
          id: "sub_netflix",
          title: "Netflix",
          url: "https://www.netflix.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=500&q=80",
          position: 1
        }
      ]
    },
    {
      id: "row_shop",
      title: "Shopping",
      position: 2,
      primary: {
        id: "main_amazon",
        title: "Amazon",
        url: "https://www.amazon.it/",
        imageUrl:
          "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=500&q=80",
        position: 0
      },
      sublinks: [
        {
          id: "sub_ebay",
          title: "eBay",
          url: "https://www.ebay.it/",
          imageUrl:
            "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=500&q=80",
          position: 0
        },
        {
          id: "sub_ali",
          title: "AliExpress",
          url: "https://www.aliexpress.com/",
          imageUrl:
            "https://images.unsplash.com/photo-1607082350899-7e105aa886ae?auto=format&fit=crop&w=500&q=80",
          position: 1
        }
      ]
    }
  ]
});

const sortRows = (rows: LinkRow[]): LinkRow[] =>
  [...rows]
    .sort((a, b) => a.position - b.position)
    .map((row, rowIndex) => ({
      ...row,
      position: rowIndex,
      sublinks: [...row.sublinks]
        .sort((a, b) => a.position - b.position)
        .map((item, subIndex) => ({ ...item, position: subIndex }))
    }));

const readState = (): DemoState => {
  const raw = localStorage.getItem(DEMO_STATE_KEY);
  if (!raw) {
    const created = createDefaultState();
    localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(created));
    return created;
  }

  try {
    const parsed = JSON.parse(raw) as DemoState;
    if (!Array.isArray(parsed.rows)) {
      throw new Error("invalid state");
    }

    return {
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : nowIso(),
      rows: sortRows(parsed.rows)
    };
  } catch {
    const reset = createDefaultState();
    localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(reset));
    return reset;
  }
};

const writeState = (state: DemoState): void => {
  const normalized: DemoState = {
    updatedAt: state.updatedAt,
    rows: sortRows(state.rows)
  };
  localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(normalized));
};

const reorderWithIds = <T extends { id: string; position: number }>(items: T[], ids: string[]): T[] => {
  const map = new Map(items.map((item) => [item.id, item]));
  const reordered: T[] = [];

  for (const id of ids) {
    const found = map.get(id);
    if (found) {
      reordered.push(found);
      map.delete(id);
    }
  }

  for (const item of map.values()) {
    reordered.push(item);
  }

  return reordered.map((item, index) => ({ ...item, position: index }));
};

const ensureRow = (state: DemoState, rowId: string): LinkRow => {
  const row = state.rows.find((item) => item.id === rowId);
  if (!row) {
    throw new Error("Riga non trovata nella demo locale");
  }
  return row;
};

const dataUrlFromFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossibile leggere il file selezionato"));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Formato file non supportato"));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });
};

export const demoApi = {
  bootstrap: async (): Promise<WorkerBootstrapResponse> => ({
    service: "reslink-worker-demo",
    version: "1.0.0-demo",
    capabilities: {
      imageUpload: true,
      storage: "memory"
    },
    profile: {
      title: "Demo locale",
      subtitle: "Anteprima frontend senza Worker reale",
      accent: "teal"
    }
  }),

  listLinks: async (): Promise<LinksPayload> => {
    const state = readState();
    return {
      updatedAt: state.updatedAt,
      rows: clone(sortRows(state.rows))
    };
  },

  saveRow: async (input: SaveRowInput): Promise<{ row: LinkRow }> => {
    const state = readState();

    if (input.id) {
      const row = ensureRow(state, input.id);
      row.title = input.title;
      row.primary.title = input.primary.title;
      row.primary.url = input.primary.url;
      row.primary.imageUrl = input.primary.imageUrl;

      state.updatedAt = nowIso();
      writeState(state);
      return { row: clone(row) };
    }

    const next: LinkRow = {
      id: uid("row"),
      title: input.title,
      position: state.rows.length,
      primary: {
        id: uid("main"),
        title: input.primary.title,
        url: input.primary.url,
        imageUrl: input.primary.imageUrl,
        position: 0
      },
      sublinks: []
    };

    state.rows.push(next);
    state.updatedAt = nowIso();
    writeState(state);

    return { row: clone(next) };
  },

  deleteRow: async (rowId: string): Promise<{ ok: true }> => {
    const state = readState();
    state.rows = state.rows.filter((row) => row.id !== rowId);
    state.rows = state.rows.map((row, index) => ({ ...row, position: index }));
    state.updatedAt = nowIso();
    writeState(state);

    return { ok: true };
  },

  saveSublink: async (input: SaveSublinkInput): Promise<{ row: LinkRow }> => {
    const state = readState();
    const row = ensureRow(state, input.rowId);

    if (input.id) {
      const existing = row.sublinks.find((item) => item.id === input.id);
      if (!existing) {
        throw new Error("Sottolink non trovato nella demo locale");
      }

      existing.title = input.title;
      existing.url = input.url;
      existing.imageUrl = input.imageUrl;
    } else {
      row.sublinks.push({
        id: uid("sub"),
        title: input.title,
        url: input.url,
        imageUrl: input.imageUrl,
        position: row.sublinks.length
      });
    }

    row.sublinks = row.sublinks.map((item, index) => ({ ...item, position: index }));

    state.updatedAt = nowIso();
    writeState(state);

    return { row: clone(row) };
  },

  deleteSublink: async (rowId: string, sublinkId: string): Promise<{ row: LinkRow }> => {
    const state = readState();
    const row = ensureRow(state, rowId);
    row.sublinks = row.sublinks
      .filter((item) => item.id !== sublinkId)
      .map((item, index) => ({ ...item, position: index }));

    state.updatedAt = nowIso();
    writeState(state);

    return { row: clone(row) };
  },

  reorder: async (payload: ReorderPayload): Promise<{ ok: true }> => {
    const state = readState();

    if (payload.rowOrder) {
      state.rows = reorderWithIds(state.rows, payload.rowOrder);
    }

    if (payload.sublinkOrder) {
      const row = ensureRow(state, payload.sublinkOrder.rowId);
      row.sublinks = reorderWithIds(row.sublinks, payload.sublinkOrder.orderedIds);
    }

    state.updatedAt = nowIso();
    writeState(state);
    return { ok: true };
  },

  uploadImage: async (file: File): Promise<{ url: string }> => {
    if (!file.type.startsWith("image/")) {
      throw new Error("Seleziona un file immagine valido");
    }

    if (file.size > MAX_DEMO_UPLOAD_BYTES) {
      throw new Error("Immagine troppo grande: massimo 450KB");
    }

    const url = await dataUrlFromFile(file);
    return { url };
  }
};
