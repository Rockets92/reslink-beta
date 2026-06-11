import { DEVICE_STORAGE_KEY } from "./constants";
import type { DeviceConfig } from "../types";

export const loadDeviceConfig = (): DeviceConfig | null => {
  const raw = localStorage.getItem(DEVICE_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as DeviceConfig;
    if (!parsed.workerUrl || !parsed.lastConnectedAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const saveDeviceConfig = (workerUrl: string): DeviceConfig => {
  const payload: DeviceConfig = {
    workerUrl,
    lastConnectedAt: new Date().toISOString()
  };
  localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(payload));
  return payload;
};

export const clearDeviceConfig = (): void => {
  localStorage.removeItem(DEVICE_STORAGE_KEY);
};
