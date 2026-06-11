import type {
  ApiErrorPayload,
  LinkRow,
  LinksPayload,
  SaveRowInput,
  SaveSublinkInput,
  WorkerBootstrapResponse
} from "../types";
import { demoApi } from "./demoApi";

export const DEMO_WORKER_URL = "demo://locale";

const isDemoWorker = (workerUrl: string): boolean => workerUrl === DEMO_WORKER_URL;

interface ReorderPayload {
  rowOrder?: string[];
  sublinkOrder?: {
    rowId: string;
    orderedIds: string[];
  };
}

const toError = (status: number, payload: unknown): Error => {
  if (typeof payload === "object" && payload && "error" in payload) {
    const maybeError = payload as ApiErrorPayload;
    return new Error(`${maybeError.error.message} (HTTP ${status})`);
  }
  return new Error(`Errore API inatteso (HTTP ${status})`);
};

const jsonRequest = async <T>(
  workerUrl: string,
  path: string,
  init: RequestInit = {}
): Promise<T> => {
  const response = await fetch(`${workerUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    throw toError(response.status, payload);
  }

  return payload as T;
};

export const workerApi = {
  bootstrap: (workerUrl: string) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.bootstrap();
    }
    return jsonRequest<WorkerBootstrapResponse>(workerUrl, "/api/bootstrap");
  },

  listLinks: (workerUrl: string) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.listLinks();
    }
    return jsonRequest<LinksPayload>(workerUrl, "/api/links");
  },

  saveRow: (workerUrl: string, row: SaveRowInput) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.saveRow(row);
    }
    return jsonRequest<{ row: LinkRow }>(workerUrl, "/api/rows", {
      method: "POST",
      body: JSON.stringify(row)
    });
  },

  deleteRow: (workerUrl: string, rowId: string) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.deleteRow(rowId);
    }
    return jsonRequest<{ ok: true }>(workerUrl, `/api/rows/${rowId}`, {
      method: "DELETE"
    });
  },

  saveSublink: (workerUrl: string, sublink: SaveSublinkInput) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.saveSublink(sublink);
    }
    return jsonRequest<{ row: LinkRow }>(workerUrl, "/api/sublinks", {
      method: "POST",
      body: JSON.stringify(sublink)
    });
  },

  deleteSublink: (workerUrl: string, rowId: string, sublinkId: string) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.deleteSublink(rowId, sublinkId);
    }
    return jsonRequest<{ row: LinkRow }>(workerUrl, `/api/rows/${rowId}/sublinks/${sublinkId}`, {
      method: "DELETE"
    });
  },

  reorder: (workerUrl: string, payload: ReorderPayload) => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.reorder(payload);
    }
    return jsonRequest<{ ok: true }>(workerUrl, "/api/reorder", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  uploadImage: async (workerUrl: string, file: File): Promise<{ url: string }> => {
    if (isDemoWorker(workerUrl)) {
      return demoApi.uploadImage(file);
    }

    const form = new FormData();
    form.append("file", file);

    const response = await fetch(`${workerUrl}/api/upload-image`, {
      method: "POST",
      body: form
    });

    const payload = (await response.json().catch(() => null)) as unknown;

    if (!response.ok) {
      throw toError(response.status, payload);
    }

    return payload as { url: string };
  }
};
