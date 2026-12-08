import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type StudioMode = 'simple' | 'advanced';
export type SimpleTemplateType = 'minimal' | 'monogram' | 'badge' | 'card';
export type ElementType = 'text' | 'icon' | 'circle' | 'square' | 'line';

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  size: number;
  color: string;
  content?: string;
  bold?: boolean;
  name?: IoniconName;
  rounded?: boolean;
}

export const CANVAS_SIZE = 320;
export const CARD_CANVAS_HEIGHT = 200;

export const DEFAULT_PALETTE: string[] = [
  '#2A9D8F',
  '#E76F51',
  '#F4A261',
  '#E9C46A',
  '#264653',
  '#1D3557',
];

export const AVAILABLE_ICONS: IoniconName[] = [
  'sparkles',
  'flame',
  'cube',
  'diamond',
  'leaf',
  'planet',
  'rocket',
  'cafe',
  'camera',
  'code-slash',
  'color-palette',
  'bulb',
  'infinite',
  'shield-checkmark',
  'heart',
  'star',
  'flash',
  'musical-notes',
];

export const DEFAULT_ADVANCED_ELEMENTS: CanvasElement[] = [
  { id: '1', type: 'circle', x: 120, y: 64, size: 80, color: DEFAULT_PALETTE[0] },
  { id: '2', type: 'icon', name: 'sparkles', x: 140, y: 84, size: 40, color: '#FFFFFF' },
  {
    id: '3',
    type: 'text',
    content: 'STUDIO',
    x: 96,
    y: 176,
    size: 28,
    bold: true,
    color: '#0F172A',
  },
];
