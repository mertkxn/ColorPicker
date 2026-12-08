import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CANVAS_SIZE,
  CARD_CANVAS_HEIGHT,
  type IoniconName,
  type SimpleTemplateType,
} from '@/types/studio';
import {
  getContrastTextColor,
  getMonogramInitials,
  getVisibleAccentColor,
} from '@/utils/colorUtils';

interface SimpleLogoTemplatesProps {
  templateType: SimpleTemplateType;
  brandName: string;
  tagline: string;
  iconName: IoniconName;
  primaryColor: string;
  backgroundColor: string;
  textColor?: string;
  cleanExport?: boolean;
}

export default function SimpleLogoTemplates({
  templateType,
  brandName,
  tagline,
  iconName,
  primaryColor,
  backgroundColor,
  textColor,
  cleanExport = false,
}: SimpleLogoTemplatesProps) {
  const contrastBg = getContrastTextColor(backgroundColor);
  const actualTextColor = textColor || contrastBg;
  // Arka plan === primaryColor olduğunda ("Ana Renk" arka planı) görünmezliği önler
  const accentColor = getVisibleAccentColor(primaryColor, backgroundColor);
  const initials = getMonogramInitials(brandName);
  const shadowStyle = cleanExport ? styles.cleanCanvas : styles.shadowedCanvas;

  switch (templateType) {
    case 'monogram':
      return (
        <View style={[styles.canvas, shadowStyle, { backgroundColor }]}>
          <View style={[styles.monogramBorder, { borderColor: accentColor }]}>
            <View style={[styles.monogramInner, { backgroundColor: accentColor }]}>
              <Text
                style={[styles.monogramLetter, { color: getContrastTextColor(accentColor) }]}
              >
                {initials}
              </Text>
            </View>
          </View>
          <Text style={[styles.brandText, { color: actualTextColor, marginTop: 16 }]}>
            {brandName || 'MARKA ADI'}
          </Text>
          {tagline ? (
            <Text style={[styles.taglineText, { color: actualTextColor, opacity: 0.72 }]}>
              {tagline}
            </Text>
          ) : null}
        </View>
      );

    case 'badge':
      return (
        <View style={[styles.canvas, shadowStyle, { backgroundColor }]}>
          <View style={[styles.badgeOuter, { borderColor: accentColor }]}>
            <View style={[styles.badgeDotted, { borderColor: accentColor }]}>
              <Ionicons name={iconName || 'sparkles'} size={40} color={accentColor} />
              <Text style={[styles.badgeBrand, { color: accentColor }]}>
                {brandName || 'ORİJİNAL'}
              </Text>
              <View style={[styles.badgeDivider, { backgroundColor: accentColor }]} />
              <Text style={[styles.badgeTagline, { color: accentColor }]}>
                {tagline || 'EST. 2026'}
              </Text>
            </View>
          </View>
        </View>
      );

    case 'card':
      return (
        <View style={[styles.canvas, styles.cardCanvas, shadowStyle, { backgroundColor }]}>
          <View style={[styles.cardAccentBar, { backgroundColor: accentColor }]} />
          <View style={styles.cardContent}>
            <View style={[styles.cardIconBox, { backgroundColor: accentColor }]}>
              <Ionicons
                name={iconName || 'cube'}
                size={28}
                color={getContrastTextColor(accentColor)}
              />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={[styles.cardBrand, { color: actualTextColor }]} numberOfLines={2}>
                {brandName || 'ŞİRKET ADI'}
              </Text>
              <Text
                style={[styles.cardTag, { color: actualTextColor, opacity: 0.72 }]}
                numberOfLines={2}
              >
                {tagline || 'Yaratıcı Tasarım & Stüdyo'}
              </Text>
            </View>
          </View>
          <View style={styles.cardFooter}>
            <Text style={[styles.cardHexInfo, { color: actualTextColor, opacity: 0.55 }]}>
              PALET: {primaryColor}
            </Text>
          </View>
        </View>
      );

    case 'minimal':
    default:
      return (
        <View style={[styles.canvas, shadowStyle, { backgroundColor }]}>
          <View style={[styles.iconContainer, { backgroundColor: `${accentColor}22` }]}>
            <Ionicons name={iconName || 'flame'} size={54} color={accentColor} />
          </View>
          <Text style={[styles.brandText, { color: actualTextColor }]}>
            {brandName || 'MARKA ADI'}
          </Text>
          {tagline ? (
            <Text style={[styles.taglineText, { color: actualTextColor, opacity: 0.72 }]}>
              {tagline}
            </Text>
          ) : null}
        </View>
      );
  }
}

const styles = StyleSheet.create({
  canvas: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  shadowedCanvas: {
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cleanCanvas: {
    borderRadius: 0,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandText: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  taglineText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3,
    marginTop: 6,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  monogramBorder: {
    width: 100,
    height: 100,
    borderRadius: 28,
    borderWidth: 3,
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monogramInner: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monogramLetter: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 1,
  },
  badgeOuter: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDotted: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  badgeBrand: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 6,
    textAlign: 'center',
  },
  badgeDivider: {
    width: 50,
    height: 2,
    marginVertical: 6,
    borderRadius: 1,
  },
  badgeTagline: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  cardCanvas: {
    width: CANVAS_SIZE,
    height: CARD_CANVAS_HEIGHT,
    borderRadius: 20,
    padding: 0,
    justifyContent: 'space-between',
  },
  cardAccentBar: {
    width: '100%',
    height: 8,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    width: '100%',
  },
  cardTextCol: {
    flex: 1,
    marginLeft: 16,
  },
  cardIconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBrand: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardTag: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  cardFooter: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    width: '100%',
    alignItems: 'flex-end',
  },
  cardHexInfo: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
