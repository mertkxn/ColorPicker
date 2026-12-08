import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getContrastTextColor } from '@/utils/colorUtils';

interface AppHeaderProps {
  selectedColor: string;
}

export default function AppHeader({ selectedColor }: AppHeaderProps) {
  const iconColor = getContrastTextColor(selectedColor);

  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={[styles.headerIconBox, { backgroundColor: selectedColor }]}>
          <Ionicons name="color-filter" size={22} color={iconColor} />
        </View>
        <View>
          <Text style={styles.headerTitle}>ColorCraft</Text>
          <Text style={styles.headerSubtitle}>Renk Seçici & Tasarım Stüdyosu</Text>
        </View>
      </View>
      <View style={styles.activeHexBadge}>
        <View style={[styles.activeSwatch, { backgroundColor: selectedColor }]} />
        <Text style={styles.activeHexText}>{selectedColor}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.1)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  activeHexBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeSwatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.15)',
  },
  activeHexText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
});
