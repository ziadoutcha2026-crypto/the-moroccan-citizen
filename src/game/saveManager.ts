import { createDefaultSave } from './data/loreAndItems';
import { SaveData } from './types';

const STORAGE_KEY = 'tmc_ziad_road_to_glory_saves_v1';

export interface SaveSlotSummary {
  slotId: number;
  data: SaveData | null;
}

export function loadAllSaveSlots(): SaveSlotSummary[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, SaveData> = raw ? JSON.parse(raw) : {};
    return [1, 2, 3].map((slotId) => ({
      slotId,
      data: parsed[String(slotId)] || null,
    }));
  } catch {
    return [1, 2, 3].map((slotId) => ({ slotId, data: null }));
  }
}

export function persistSaveSlot(save: SaveData): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, SaveData> = raw ? JSON.parse(raw) : {};
    parsed[String(save.slotId)] = { ...save, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createNewSaveInSlot(slotId: number): SaveData {
  const fresh = createDefaultSave(slotId);
  persistSaveSlot(fresh);
  return fresh;
}

export function deleteSaveSlot(slotId: number): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, SaveData> = raw ? JSON.parse(raw) : {};
    delete parsed[String(slotId)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore
  }
}
