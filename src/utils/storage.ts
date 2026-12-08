import { Platform } from 'react-native';
import type { CanvasElement, IoniconName, SimpleTemplateType, StudioMode } from '@/types/studio';

const STORAGE_FILENAME = 'colorcraft_persisted_state_v1.json';
const WEB_STORAGE_KEY = 'colorcraft:persisted_state:v1';

export interface PersistedAppState {
  dominantColors: string[];
  selectedColor: string;
  savedColors: string[];
  studioMode: StudioMode;
  simpleTemplate: SimpleTemplateType;
  brandName: string;
  tagline: string;
  selectedIcon: IoniconName;
  simpleBgColor: string;
  simplePrimaryColor: string;
  advancedBg: string;
  advancedElements: CanvasElement[];
}

export async function loadPersistedState(): Promise<Partial<PersistedAppState> | null> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<PersistedAppState>) : null;
    }

    const { File, Paths } = await import('expo-file-system');
    const file = new File(Paths.document, STORAGE_FILENAME);
    if (!file.exists) return null;
    const raw = await file.text();
    return raw ? (JSON.parse(raw) as Partial<PersistedAppState>) : null;
  } catch (err) {
    console.warn('Kaydedilmiş durum okunamadı:', err);
    return null;
  }
}

export async function savePersistedState(state: PersistedAppState): Promise<void> {
  try {
    const serialized = JSON.stringify(state);
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(WEB_STORAGE_KEY, serialized);
      }
      return;
    }

    const { File, Paths } = await import('expo-file-system');
    const file = new File(Paths.document, STORAGE_FILENAME);
    if (!file.exists) {
      file.create({ intermediates: true });
    }
    file.write(serialized);
  } catch (err) {
    console.warn('Durum kaydedilemedi:', err);
  }
}
