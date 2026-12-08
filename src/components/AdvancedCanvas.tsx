import React, { useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CANVAS_SIZE, type CanvasElement } from '@/types/studio';

interface AdvancedCanvasProps {
  canvasBg: string;
  elements: CanvasElement[];
  selectedId: string | null;
  cleanExport?: boolean;
  onSelectElement: (id: string | null) => void;
  onBeginDrag?: () => void;
  onDragElement?: (id: string, x: number, y: number) => void;
  onEndDrag?: (didMove: boolean) => void;
  onDragActiveChange?: (active: boolean) => void;
}

interface DraggableItemProps {
  element: CanvasElement;
  isSelected: boolean;
  showSelectionBorder: boolean;
  onSelect: (id: string) => void;
  onBeginDrag?: () => void;
  onDragElement?: (id: string, x: number, y: number) => void;
  onEndDrag?: (didMove: boolean) => void;
  onDragActiveChange?: (active: boolean) => void;
}

function DraggableCanvasItem({
  element,
  isSelected,
  showSelectionBorder,
  onSelect,
  onBeginDrag,
  onDragElement,
  onEndDrag,
  onDragActiveChange,
}: DraggableItemProps) {
  const dragRef = useRef({
    startPageX: 0,
    startPageY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const handleGrant = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    dragRef.current = {
      startPageX: pageX,
      startPageY: pageY,
      origX: element.x,
      origY: element.y,
      moved: false,
    };
    onSelect(element.id);
    onBeginDrag?.();
    onDragActiveChange?.(true);
  };

  const handleMove = (e: GestureResponderEvent) => {
    if (!onDragElement) return;
    const { pageX, pageY } = e.nativeEvent;
    const dx = pageX - dragRef.current.startPageX;
    const dy = pageY - dragRef.current.startPageY;
    if (!dragRef.current.moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) {
      return;
    }
    dragRef.current.moved = true;
    onDragElement(element.id, dragRef.current.origX + dx, dragRef.current.origY + dy);
  };

  const handleFinish = () => {
    const didMove = dragRef.current.moved;
    dragRef.current.moved = false;
    onDragActiveChange?.(false);
    onEndDrag?.(didMove);
  };

  return (
    <View
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={handleGrant}
      onResponderMove={handleMove}
      onResponderRelease={handleFinish}
      onResponderTerminate={handleFinish}
      style={[
        styles.elementWrapper,
        {
          left: element.x,
          top: element.y,
        },
        isSelected && showSelectionBorder && styles.selectedBorder,
      ]}
    >
      {element.type === 'text' && (
        <Text
          style={{
            color: element.color,
            fontSize: element.size,
            fontWeight: element.bold ? '800' : '500',
            letterSpacing: 1,
          }}
        >
          {element.content || 'METİN'}
        </Text>
      )}

      {element.type === 'icon' && (
        <Ionicons name={element.name || 'cube'} size={element.size} color={element.color} />
      )}

      {element.type === 'circle' && (
        <View
          style={{
            width: element.size,
            height: element.size,
            borderRadius: element.size / 2,
            backgroundColor: element.color,
          }}
        />
      )}

      {element.type === 'square' && (
        <View
          style={{
            width: element.size,
            height: element.size,
            borderRadius: element.rounded ? 16 : 0,
            backgroundColor: element.color,
          }}
        />
      )}

      {element.type === 'line' && (
        <View
          style={{
            width: element.size * 2,
            height: 4,
            backgroundColor: element.color,
            borderRadius: 2,
          }}
        />
      )}
    </View>
  );
}

export default function AdvancedCanvas({
  canvasBg,
  elements,
  selectedId,
  cleanExport = false,
  onSelectElement,
  onBeginDrag,
  onDragElement,
  onEndDrag,
  onDragActiveChange,
}: AdvancedCanvasProps) {
  return (
    <View
      style={[
        styles.canvas,
        cleanExport ? styles.cleanCanvas : styles.shadowedCanvas,
        { backgroundColor: canvasBg },
      ]}
    >
      {/* Tuvalin boş alanına dokunulduğunda seçimi kaldır */}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => onSelectElement(null)} />

      {elements.length === 0 && !cleanExport && (
        <View pointerEvents="none" style={styles.emptyNotice}>
          <Ionicons name="add-circle-outline" size={36} color="#94A3B8" />
          <Text style={styles.emptyNoticeText}>
            Aşağıdaki butonları kullanarak tuvale metin, ikon, şekil veya çizgi ekleyin.
          </Text>
        </View>
      )}

      {elements.map((el) => (
        <DraggableCanvasItem
          key={el.id}
          element={el}
          isSelected={el.id === selectedId}
          showSelectionBorder={!cleanExport}
          onSelect={(id) => onSelectElement(id)}
          onBeginDrag={onBeginDrag}
          onDragElement={onDragElement}
          onEndDrag={onEndDrag}
          onDragActiveChange={onDragActiveChange}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
    alignSelf: 'center',
  },
  shadowedCanvas: {
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cleanCanvas: {
    borderRadius: 0,
  },
  elementWrapper: {
    position: 'absolute',
    padding: 6,
    borderRadius: 6,
  },
  selectedBorder: {
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
  emptyNotice: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyNoticeText: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});
