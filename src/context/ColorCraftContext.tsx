import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CANVAS_SIZE,
  DEFAULT_ADVANCED_ELEMENTS,
  DEFAULT_PALETTE,
  type CanvasElement,
  type ElementType,
  type IoniconName,
  type SimpleTemplateType,
  type StudioMode,
} from '@/types/studio';
import { prepareAndAnalyzeImage } from '@/utils/imageColorExtractor';
import { loadPersistedState, savePersistedState } from '@/utils/storage';

const MAX_HISTORY = 30;

export function estimateElementBounds(el: CanvasElement): { width: number; height: number } {
  const pad = 12;
  if (el.type === 'line') {
    return { width: el.size * 2 + pad, height: 16 };
  }
  if (el.type === 'text') {
    const charCount = Math.max(1, Array.from(el.content || 'METİN').length);
    const estW = Math.min(CANVAS_SIZE - 8, Math.max(28, charCount * el.size * 0.58 + pad));
    const estH = el.size * 1.25 + pad;
    return { width: estW, height: estH };
  }
  return { width: el.size + pad, height: el.size + pad };
}

export function clampElementPosition(
  el: CanvasElement,
  rawX: number,
  rawY: number
): { x: number; y: number } {
  const { width, height } = estimateElementBounds(el);
  const maxX = Math.max(0, CANVAS_SIZE - width);
  const maxY = Math.max(0, CANVAS_SIZE - height);
  return {
    x: Math.round(Math.max(0, Math.min(maxX, rawX))),
    y: Math.round(Math.max(0, Math.min(maxY, rawY))),
  };
}

interface ColorCraftContextValue {
  // Görsel & Palet
  imageUri: string | null;
  isAnalyzingImage: boolean;
  dominantColors: string[];
  selectedColor: string;
  savedColors: string[];
  setSelectedColor: (color: string) => void;
  toggleSaveColor: (color: string) => void;
  loadNewImage: (rawUri: string) => Promise<void>;
  applyColorToDesign: (color: string) => void;

  // Basit Stüdyo
  studioMode: StudioMode;
  setStudioMode: (mode: StudioMode) => void;
  simpleTemplate: SimpleTemplateType;
  setSimpleTemplate: (t: SimpleTemplateType) => void;
  brandName: string;
  setBrandName: (v: string) => void;
  tagline: string;
  setTagline: (v: string) => void;
  selectedIcon: IoniconName;
  setSelectedIcon: (icon: IoniconName) => void;
  simpleBgColor: string;
  setSimpleBgColor: (c: string) => void;
  simplePrimaryColor: string;
  setSimplePrimaryColor: (c: string) => void;

  // Gelişmiş Stüdyo
  advancedBg: string;
  setAdvancedBg: (c: string) => void;
  advancedElements: CanvasElement[];
  selectedElementId: string | null;
  selectedElement: CanvasElement | null;
  setSelectedElementId: (id: string | null) => void;
  addElement: (type: ElementType) => void;
  updateSelectedElement: (patch: Partial<CanvasElement>) => void;
  moveSelectedElement: (dx: number, dy: number) => void;
  resizeSelectedElement: (delta: number) => void;
  bringSelectedForward: () => void;
  sendSelectedBackward: () => void;
  deleteSelectedElement: () => void;
  resetAdvancedCanvas: () => void;

  // Sürükle & Undo/Redo
  beginElementDrag: () => void;
  dragElementLive: (id: string, x: number, y: number) => void;
  endElementDrag: (didMove: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
}

const ColorCraftContext = createContext<ColorCraftContextValue | null>(null);

export function ColorCraftProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);

  // Görsel & Palet durumları
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [dominantColors, setDominantColors] = useState<string[]>(DEFAULT_PALETTE);
  const [selectedColor, setSelectedColor] = useState<string>(DEFAULT_PALETTE[0]);
  const [savedColors, setSavedColors] = useState<string[]>([]);

  // Basit Stüdyo durumları
  const [studioMode, setStudioMode] = useState<StudioMode>('simple');
  const [simpleTemplate, setSimpleTemplate] = useState<SimpleTemplateType>('minimal');
  const [brandName, setBrandName] = useState<string>('STUDIO');
  const [tagline, setTagline] = useState<string>('CREATIVE DESIGN');
  const [selectedIcon, setSelectedIcon] = useState<IoniconName>('sparkles');
  const [simpleBgColor, setSimpleBgColor] = useState<string>('#FFFFFF');
  const [simplePrimaryColor, setSimplePrimaryColor] = useState<string>(DEFAULT_PALETTE[0]);

  // Gelişmiş Tuval durumları & geçmiş (Undo/Redo)
  const [advancedBg, setAdvancedBg] = useState<string>('#FFFFFF');
  const [canvasHistory, setCanvasHistory] = useState<{
    elements: CanvasElement[];
    past: CanvasElement[][];
    future: CanvasElement[][];
  }>({
    elements: DEFAULT_ADVANCED_ELEMENTS,
    past: [],
    future: [],
  });
  const advancedElements = canvasHistory.elements;
  const [selectedElementId, setSelectedElementId] = useState<string | null>('1');
  const preDragSnapshotRef = useRef<CanvasElement[] | null>(null);

  // Başlangıçta kalıcı veriyi yükle
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadPersistedState();
      if (active && saved) {
        if (Array.isArray(saved.dominantColors) && saved.dominantColors.length > 0) {
          setDominantColors(saved.dominantColors);
        }
        if (saved.selectedColor) setSelectedColor(saved.selectedColor);
        if (Array.isArray(saved.savedColors)) setSavedColors(saved.savedColors);
        if (saved.studioMode) setStudioMode(saved.studioMode);
        if (saved.simpleTemplate) setSimpleTemplate(saved.simpleTemplate);
        if (typeof saved.brandName === 'string') setBrandName(saved.brandName);
        if (typeof saved.tagline === 'string') setTagline(saved.tagline);
        if (saved.selectedIcon) setSelectedIcon(saved.selectedIcon);
        if (saved.simpleBgColor) setSimpleBgColor(saved.simpleBgColor);
        if (saved.simplePrimaryColor) setSimplePrimaryColor(saved.simplePrimaryColor);
        if (saved.advancedBg) setAdvancedBg(saved.advancedBg);
        if (Array.isArray(saved.advancedElements)) {
          setCanvasHistory({
            elements: saved.advancedElements,
            past: [],
            future: [],
          });
          setSelectedElementId(saved.advancedElements[0]?.id ?? null);
        }
      }
      if (active) setIsHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Değişiklikleri gecikmeli (debounced) olarak diske/localStorage'a kaydet
  useEffect(() => {
    if (!isHydrated) return;
    const handle = setTimeout(() => {
      void savePersistedState({
        dominantColors,
        selectedColor,
        savedColors,
        studioMode,
        simpleTemplate,
        brandName,
        tagline,
        selectedIcon,
        simpleBgColor,
        simplePrimaryColor,
        advancedBg,
        advancedElements,
      });
    }, 350);
    return () => clearTimeout(handle);
  }, [
    isHydrated,
    dominantColors,
    selectedColor,
    savedColors,
    studioMode,
    simpleTemplate,
    brandName,
    tagline,
    selectedIcon,
    simpleBgColor,
    simplePrimaryColor,
    advancedBg,
    advancedElements,
  ]);

  const commitElements = useCallback(
    (updater: (prev: CanvasElement[]) => CanvasElement[]) => {
      setCanvasHistory((state) => {
        const next = updater(state.elements);
        if (next === state.elements) return state;
        return {
          elements: next,
          past: [...state.past.slice(-(MAX_HISTORY - 1)), state.elements],
          future: [],
        };
      });
    },
    []
  );

  const loadNewImage = useCallback(async (rawUri: string) => {
    setIsAnalyzingImage(true);
    try {
      const result = await prepareAndAnalyzeImage(rawUri, 6);
      setImageUri(result.uri);
      setDominantColors(result.dominantColors);
      if (result.dominantColors[0]) {
        setSelectedColor(result.dominantColors[0]);
        setSimplePrimaryColor(result.dominantColors[0]);
      }
    } finally {
      setIsAnalyzingImage(false);
    }
  }, []);

  const toggleSaveColor = useCallback((color: string) => {
    const normalized = color.toUpperCase();
    setSavedColors((prev) =>
      prev.includes(normalized)
        ? prev.filter((c) => c !== normalized)
        : [normalized, ...prev].slice(0, 16)
    );
  }, []);

  const addElement = useCallback(
    (type: ElementType) => {
      const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let newEl: CanvasElement;
      if (type === 'text') {
        newEl = {
          id: newId,
          type: 'text',
          content: 'YENİ METİN',
          x: 78,
          y: 140,
          size: 22,
          bold: true,
          color: selectedColor,
        };
      } else if (type === 'icon') {
        newEl = {
          id: newId,
          type: 'icon',
          name: 'cube',
          x: 130,
          y: 125,
          size: 50,
          color: selectedColor,
        };
      } else if (type === 'circle') {
        newEl = {
          id: newId,
          type: 'circle',
          x: 120,
          y: 120,
          size: 70,
          color: selectedColor,
        };
      } else if (type === 'square') {
        newEl = {
          id: newId,
          type: 'square',
          x: 120,
          y: 120,
          size: 70,
          rounded: true,
          color: selectedColor,
        };
      } else {
        newEl = {
          id: newId,
          type: 'line',
          x: 94,
          y: 152,
          size: 60,
          color: selectedColor,
        };
      }
      commitElements((prev) => [...prev, newEl]);
      setSelectedElementId(newId);
    },
    [commitElements, selectedColor]
  );

  const updateSelectedElement = useCallback(
    (patch: Partial<CanvasElement>) => {
      if (!selectedElementId) return;
      commitElements((prev) =>
        prev.map((el) => {
          if (el.id !== selectedElementId) return el;
          const updated = { ...el, ...patch };
          const pos = clampElementPosition(updated, updated.x, updated.y);
          return { ...updated, ...pos };
        })
      );
    },
    [commitElements, selectedElementId]
  );

  const moveSelectedElement = useCallback(
    (dx: number, dy: number) => {
      if (!selectedElementId) return;
      commitElements((prev) =>
        prev.map((el) => {
          if (el.id !== selectedElementId) return el;
          const pos = clampElementPosition(el, el.x + dx, el.y + dy);
          return { ...el, ...pos };
        })
      );
    },
    [commitElements, selectedElementId]
  );

  const resizeSelectedElement = useCallback(
    (delta: number) => {
      if (!selectedElementId) return;
      commitElements((prev) =>
        prev.map((el) => {
          if (el.id !== selectedElementId) return el;
          const nextSize = Math.max(12, Math.min(180, el.size + delta));
          const updated = { ...el, size: nextSize };
          const pos = clampElementPosition(updated, updated.x, updated.y);
          return { ...updated, ...pos };
        })
      );
    },
    [commitElements, selectedElementId]
  );

  const bringSelectedForward = useCallback(() => {
    if (!selectedElementId) return;
    commitElements((prev) => {
      const idx = prev.findIndex((el) => el.id === selectedElementId);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(idx + 1, 0, item);
      return copy;
    });
  }, [commitElements, selectedElementId]);

  const sendSelectedBackward = useCallback(() => {
    if (!selectedElementId) return;
    commitElements((prev) => {
      const idx = prev.findIndex((el) => el.id === selectedElementId);
      if (idx <= 0) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(idx - 1, 0, item);
      return copy;
    });
  }, [commitElements, selectedElementId]);

  const deleteSelectedElement = useCallback(() => {
    if (!selectedElementId) return;
    commitElements((prev) => prev.filter((el) => el.id !== selectedElementId));
    setSelectedElementId(null);
  }, [commitElements, selectedElementId]);

  const resetAdvancedCanvas = useCallback(() => {
    commitElements(() => DEFAULT_ADVANCED_ELEMENTS);
    setSelectedElementId(DEFAULT_ADVANCED_ELEMENTS[0]?.id ?? null);
  }, [commitElements]);

  const beginElementDrag = useCallback(() => {
    preDragSnapshotRef.current = canvasHistory.elements;
  }, [canvasHistory.elements]);

  const dragElementLive = useCallback((id: string, rawX: number, rawY: number) => {
    setCanvasHistory((state) => ({
      ...state,
      elements: state.elements.map((el) => {
        if (el.id !== id) return el;
        const pos = clampElementPosition(el, rawX, rawY);
        return { ...el, ...pos };
      }),
    }));
  }, []);

  const endElementDrag = useCallback((didMove: boolean) => {
    const snapshot = preDragSnapshotRef.current;
    preDragSnapshotRef.current = null;
    if (didMove && snapshot) {
      setCanvasHistory((state) => ({
        ...state,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }));
    }
  }, []);

  const undo = useCallback(() => {
    setCanvasHistory((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        elements: previous,
        past: state.past.slice(0, -1),
        future: [state.elements, ...state.future].slice(0, MAX_HISTORY),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setCanvasHistory((state) => {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return {
        elements: next,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), state.elements],
        future: rest,
      };
    });
  }, []);

  const applyColorToDesign = useCallback(
    (color: string) => {
      setSimplePrimaryColor(color);
      if (selectedElementId) {
        commitElements((prev) =>
          prev.map((el) => (el.id === selectedElementId ? { ...el, color } : el))
        );
      }
    },
    [commitElements, selectedElementId]
  );

  const selectedElement = useMemo(
    () => advancedElements.find((el) => el.id === selectedElementId) ?? null,
    [advancedElements, selectedElementId]
  );

  const value = useMemo<ColorCraftContextValue>(
    () => ({
      imageUri,
      isAnalyzingImage,
      dominantColors,
      selectedColor,
      savedColors,
      setSelectedColor,
      toggleSaveColor,
      loadNewImage,
      applyColorToDesign,
      studioMode,
      setStudioMode,
      simpleTemplate,
      setSimpleTemplate,
      brandName,
      setBrandName,
      tagline,
      setTagline,
      selectedIcon,
      setSelectedIcon,
      simpleBgColor,
      setSimpleBgColor,
      simplePrimaryColor,
      setSimplePrimaryColor,
      advancedBg,
      setAdvancedBg,
      advancedElements,
      selectedElementId,
      selectedElement,
      setSelectedElementId,
      addElement,
      updateSelectedElement,
      moveSelectedElement,
      resizeSelectedElement,
      bringSelectedForward,
      sendSelectedBackward,
      deleteSelectedElement,
      resetAdvancedCanvas,
      beginElementDrag,
      dragElementLive,
      endElementDrag,
      canUndo: canvasHistory.past.length > 0,
      canRedo: canvasHistory.future.length > 0,
      undo,
      redo,
    }),
    [
      imageUri,
      isAnalyzingImage,
      dominantColors,
      selectedColor,
      savedColors,
      toggleSaveColor,
      loadNewImage,
      applyColorToDesign,
      studioMode,
      simpleTemplate,
      brandName,
      tagline,
      selectedIcon,
      simpleBgColor,
      simplePrimaryColor,
      advancedBg,
      advancedElements,
      selectedElementId,
      selectedElement,
      addElement,
      updateSelectedElement,
      moveSelectedElement,
      resizeSelectedElement,
      bringSelectedForward,
      sendSelectedBackward,
      deleteSelectedElement,
      resetAdvancedCanvas,
      beginElementDrag,
      dragElementLive,
      endElementDrag,
      canvasHistory.past.length,
      canvasHistory.future.length,
      undo,
      redo,
    ]
  );

  return <ColorCraftContext.Provider value={value}>{children}</ColorCraftContext.Provider>;
}

export function useColorCraft(): ColorCraftContextValue {
  const ctx = useContext(ColorCraftContext);
  if (!ctx) {
    throw new Error('useColorCraft yalnızca ColorCraftProvider içinde kullanılabilir.');
  }
  return ctx;
}
