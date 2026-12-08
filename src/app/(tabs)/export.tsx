import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useColorCraft } from '@/context/ColorCraftContext';
import { getContrastTextColor } from '@/utils/colorUtils';

type ExportFormat = 'css' | 'tailwind' | 'json' | 'hex';

export default function PaletteExportScreen() {
  const { dominantColors } = useColorCraft();
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerCopied = (key: string) => {
    setCopiedFormat(key);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedFormat(null), 1600);
  };

  const cssCode = `:root {\n${dominantColors
    .map((c, i) => `  --color-${i + 1}: ${c};`)
    .join('\n')}\n}`;

  const tailwindCode = `colors: {\n${dominantColors
    .map((c, i) => `  brand${i + 1}: '${c}',`)
    .join('\n')}\n}`;

  const jsonCode = JSON.stringify({ palette: dominantColors }, null, 2);
  const hexListCode = dominantColors.join(', ');

  const copyPaletteCode = async (format: ExportFormat) => {
    const map: Record<ExportFormat, string> = {
      css: cssCode,
      tailwind: tailwindCode,
      json: jsonCode,
      hex: hexListCode,
    };
    await Clipboard.setStringAsync(map[format]);
    triggerCopied(format);
  };

  const copySingleSwatch = async (hex: string) => {
    await Clipboard.setStringAsync(hex);
    triggerCopied(hex);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        <Text style={styles.exportTitle}>Renk Paleti Kodları</Text>
        <Text style={styles.exportSubtitle}>
          Web ve mobil projelerinizde doğrudan kullanabileceğiniz renk kodları. Tek tek kopyalamak
          için renk şeridine dokunun.
        </Text>

        {/* Kontrast korumalı palet önizleme şeridi */}
        <View style={styles.palettePreviewStrip}>
          {dominantColors.map((c, i) => {
            const textColor = getContrastTextColor(c);
            const isCopied = copiedFormat === c;
            return (
              <TouchableOpacity
                key={`strip-${i}-${c}`}
                style={[styles.paletteStripItem, { backgroundColor: c }]}
                onPress={() => copySingleSwatch(c)}
                activeOpacity={0.85}
              >
                <Text style={[styles.paletteStripHex, { color: textColor }]}>
                  {isCopied ? 'KOPYA!' : c}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.codeExportCard} onPress={() => copyPaletteCode('css')}>
          <View style={styles.codeExportHeader}>
            <View style={styles.codeHeaderLeft}>
              <Ionicons name="logo-css3" size={22} color="#3B82F6" />
              <Text style={styles.codeExportTitle}>CSS Variables Olarak Kopyala</Text>
            </View>
            <Text style={styles.copyStatusText}>
              {copiedFormat === 'css' ? 'Kopyalandı!' : 'Kopyala'}
            </Text>
          </View>
          <Text style={styles.codeSnippet}>{cssCode}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.codeExportCard}
          onPress={() => copyPaletteCode('tailwind')}
        >
          <View style={styles.codeExportHeader}>
            <View style={styles.codeHeaderLeft}>
              <Ionicons name="color-wand-outline" size={22} color="#06B6D4" />
              <Text style={styles.codeExportTitle}>Tailwind / Tema Nesnesi</Text>
            </View>
            <Text style={styles.copyStatusText}>
              {copiedFormat === 'tailwind' ? 'Kopyalandı!' : 'Kopyala'}
            </Text>
          </View>
          <Text style={styles.codeSnippet}>{tailwindCode}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.codeExportCard} onPress={() => copyPaletteCode('json')}>
          <View style={styles.codeExportHeader}>
            <View style={styles.codeHeaderLeft}>
              <Ionicons name="logo-javascript" size={22} color="#F59E0B" />
              <Text style={styles.codeExportTitle}>JSON Formatında Kopyala</Text>
            </View>
            <Text style={styles.copyStatusText}>
              {copiedFormat === 'json' ? 'Kopyalandı!' : 'Kopyala'}
            </Text>
          </View>
          <Text style={styles.codeSnippet}>{jsonCode}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.codeExportCard} onPress={() => copyPaletteCode('hex')}>
          <View style={styles.codeExportHeader}>
            <View style={styles.codeHeaderLeft}>
              <Ionicons name="copy-outline" size={22} color="#10B981" />
              <Text style={styles.codeExportTitle}>HEX Kodları Listesi</Text>
            </View>
            <Text style={styles.copyStatusText}>
              {copiedFormat === 'hex' ? 'Kopyalandı!' : 'Kopyala'}
            </Text>
          </View>
          <Text style={styles.codeSnippet}>{hexListCode}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 520,
    paddingVertical: 4,
  },
  exportTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  exportSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 20,
  },
  palettePreviewStrip: {
    flexDirection: 'row',
    height: 84,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  paletteStripItem: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 8,
  },
  paletteStripHex: {
    fontSize: 9,
    fontWeight: '800',
  },
  codeExportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  codeExportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  codeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  codeExportTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  copyStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B82F6',
  },
  codeSnippet: {
    backgroundColor: '#0F172A',
    color: '#38BDF8',
    padding: 12,
    borderRadius: 10,
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
});
