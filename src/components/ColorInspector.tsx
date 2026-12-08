import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { getContrastTextColor, hexToRgb, rgbToHsl } from '@/utils/colorUtils';

interface ColorInspectorProps {
  color: string;
  isSaved?: boolean;
  onToggleSaveColor?: (color: string) => void;
  onUseInDesign?: (color: string) => void;
}

export default function ColorInspector({
  color,
  isSaved = false,
  onToggleSaveColor,
  onUseInDesign,
}: ColorInspectorProps) {
  const [copiedKey, setCopiedKey] = useState<'hex' | 'rgb' | 'hsl' | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const rgb = hexToRgb(color);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const contrastText = getContrastTextColor(color);
  const isLightText = contrastText === '#FFFFFF';

  const copyToClipboard = async (text: string, key: 'hex' | 'rgb' | 'hsl') => {
    await Clipboard.setStringAsync(text);
    setCopiedKey(key);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedKey(null), 1500);
  };

  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslString = `hsl(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;
  const pillBg = isLightText ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.1)';
  const dividerColor = isLightText ? 'rgba(255,255,255,0.25)' : 'rgba(15,23,42,0.14)';

  return (
    <View style={styles.container}>
      <View style={[styles.colorPreview, { backgroundColor: color }]}>
        <View style={styles.colorHeader}>
          <Text style={[styles.colorHexLarge, { color: contrastText }]}>{color}</Text>
          <View style={styles.headerActions}>
            {onToggleSaveColor && (
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: pillBg }]}
                onPress={() => onToggleSaveColor(color)}
                accessibilityLabel="Favorilere ekle veya çıkar"
              >
                <Ionicons
                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={18}
                  color={contrastText}
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: pillBg }]}
              onPress={() => copyToClipboard(color, 'hex')}
              accessibilityLabel="HEX kodunu kopyala"
            >
              <Ionicons
                name={copiedKey === 'hex' ? 'checkmark' : 'copy-outline'}
                size={18}
                color={contrastText}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.colorSubCodes, { borderTopColor: dividerColor }]}>
          <TouchableOpacity onPress={() => copyToClipboard(rgbString, 'rgb')}>
            <Text style={[styles.codeText, { color: contrastText }]}>
              {copiedKey === 'rgb' ? 'Kopyalandı!' : rgbString}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => copyToClipboard(hslString, 'hsl')}>
            <Text style={[styles.codeText, { color: contrastText }]}>
              {copiedKey === 'hsl' ? 'Kopyalandı!' : hslString}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {onUseInDesign && (
        <TouchableOpacity style={styles.actionBtn} onPress={() => onUseInDesign(color)}>
          <Ionicons name="color-wand" size={18} color="#FFFFFF" />
          <Text style={styles.actionBtnText}>Bu Rengi Tasarımda Kullan</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  colorPreview: {
    borderRadius: 18,
    padding: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  colorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  colorHexLarge: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
  },
  colorSubCodes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
  },
  codeText: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.92,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 10,
    gap: 8,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
