export type ThemeMode = "dark" | "light";

export interface WorkerBootstrapResponse {
  service: string;
  version: string;
  capabilities: {
    imageUpload: boolean;
    storage: "kv" | "memory" | "d1";
  };
  profile: {
    title: string;
    subtitle: string;
    accent: string;
  };
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  imageUrl: string;
  position: number;
}

export interface LinkRow {
  id: string;
  title: string;
  position: number;
  primary: LinkItem;
  sublinks: LinkItem[];
}

export interface LinksPayload {
  updatedAt: string;
  rows: LinkRow[];
}

export interface DeviceConfig {
  workerUrl: string;
  lastConnectedAt: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: string;
  };
}

export interface SaveRowInput {
  id?: string;
  title: string;
  position?: number;
  primary: {
    title: string;
    url: string;
    imageUrl: string;
  };
}

export interface SaveSublinkInput {
  id?: string;
  rowId: string;
  title: string;
  url: string;
  imageUrl: string;
  position?: number;
}
