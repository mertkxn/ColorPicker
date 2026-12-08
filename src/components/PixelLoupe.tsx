import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getContrastTextColor } from '@/utils/colorUtils';

interface PixelLoupeProps {
  x: number;
  y: number;
  boxWidth: number;
  boxHeight: number;
  color: string;
  pixelGrid: string[][] | null;
}

const LOUPE_SIZE = 78;

export default function PixelLoupe({
  x,
  y,
  boxWidth,
  boxHeight,
  color,
  pixelGrid,
}: PixelLoupeProps) {
  const clampedLeft = Math.max(8, Math.min(Math.max(8, boxWidth - LOUPE_SIZE - 8), x - LOUPE_SIZE / 2));
  // Üst kenara çok yakınsa büyüteci parmağın altına al, değilse üstünde göster
  const rawTop = y < LOUPE_SIZE + 26 ? y + 22 : y - LOUPE_SIZE - 22;
  const clampedTop = Math.max(8, Math.min(Math.max(8, boxHeight - LOUPE_SIZE - 24), rawTop));

  const centerIdx = pixelGrid ? Math.floor(pixelGrid.length / 2) : 0;
  const labelTextColor = getContrastTextColor(color);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrapper,
        {
          left: clampedLeft,
          top: clampedTop,
        },
      ]}
    >
      <View style={[styles.lens, { borderColor: color }]}>
        {pixelGrid ? (
          <View style={styles.gridContainer}>
            {pixelGrid.map((row, rIdx) => (
              <View key={`r-${rIdx}`} style={styles.gridRow}>
                {row.map((cellHex, cIdx) => {
                  const isCenter = rIdx === centerIdx && cIdx === centerIdx;
                  return (
                    <View
                      key={`c-${rIdx}-${cIdx}`}
                      style={[
                        styles.gridCell,
                        { backgroundColor: cellHex },
                        isCenter && [
                          styles.centerReticle,
                          { borderColor: getContrastTextColor(cellHex) },
                        ],
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.fallbackFill, { backgroundColor: color }]} />
        )}
      </View>
      <View style={[styles.hexTag, { backgroundColor: color }]}>
        <Text style={[styles.hexTagText, { color: labelTextColor }]}>{color}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 20,
  },
  lens: {
    width: LOUPE_SIZE,
    height: LOUPE_SIZE,
    borderRadius: LOUPE_SIZE / 2,
    borderWidth: 3,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  gridContainer: {
    flex: 1,
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
  },
  gridCell: {
    flex: 1,
    borderWidth: 0.25,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  centerReticle: {
    borderWidth: 1.5,
  },
  fallbackFill: {
    flex: 1,
  },
  hexTag: {
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.15)',
  },
  hexTagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
