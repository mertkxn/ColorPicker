import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DesignCaptureBox, { type DesignCaptureHandle } from '@/components/DesignCaptureBox';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import AdvancedCanvas from '@/components/AdvancedCanvas';
import SimpleLogoTemplates from '@/components/SimpleLogoTemplates';
import { useColorCraft } from '@/context/ColorCraftContext';
import { AVAILABLE_ICONS, type SimpleTemplateType } from '@/types/studio';
import { getContrastTextColor } from '@/utils/colorUtils';
import {
  downloadDesignOnWeb,
  shareDesignOnWeb,
  type WebExportPayload,
} from '@/utils/webCanvasExporter';

const TEMPLATE_OPTIONS: { id: SimpleTemplateType; label: string }[] = [
  { id: 'minimal', label: 'Minimal İkon' },
  { id: 'monogram', label: 'Monogram' },
  { id: 'badge', label: 'Rozet' },
  { id: 'card', label: 'Kartvizit' },
];

const ELEMENT_TYPE_LABELS: Record<string, string> = {
  text: 'Metin Katmanı',
  icon: 'İkon Katmanı',
  circle: 'Daire Katmanı',
  square: 'Kare Katmanı',
  line: 'Çizgi Katmanı',
};

export default function StudioScreen() {
  const {
    dominantColors,
    selectedColor,
    savedColors,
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
    canUndo,
    canRedo,
    undo,
    redo,
  } = useColorCraft();

  const captureRef = useRef<DesignCaptureHandle | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isDraggingLayer, setIsDraggingLayer] = useState(false);

  const uniqueSwatches = useMemo(() => {
    const raw = [selectedColor, ...dominantColors, ...savedColors];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of raw) {
      const upper = c.toUpperCase();
      if (!seen.has(upper)) {
        seen.add(upper);
        list.push(upper);
      }
    }
    return list;
  }, [dominantColors, savedColors, selectedColor]);

  const layerColorOptions = useMemo(() => {
    const extra = ['#FFFFFF', '#0F172A', '#F1F5F9'];
    const seen = new Set(uniqueSwatches);
    const list = [...uniqueSwatches];
    for (const c of extra) {
      if (!seen.has(c)) {
        seen.add(c);
        list.push(c);
      }
    }
    return list;
  }, [uniqueSwatches]);

  const webPayload: WebExportPayload = {
    studioMode,
    simpleTemplate,
    brandName,
    tagline,
    iconName: selectedIcon,
    primaryColor: simplePrimaryColor,
    simpleBgColor,
    advancedBg,
    advancedElements,
  };

  /**
   * Seçili katman çerçevesini ve gölge kenarlıklarını gizleyip temiz yüksek çözünürlüklü PNG yakalar.
   */
  const captureHighResNativePng = async (): Promise<string> => {
    setIsCapturing(true);
    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      if (!captureRef.current) {
        throw new Error('Tuval yakalayıcı hazır değil.');
      }
      const uri = await captureRef.current.capture();
      return uri;
    } finally {
      setIsCapturing(false);
    }
  };

  const saveDesignToGallery = async () => {
    if (Platform.OS === 'web') {
      const ok = await downloadDesignOnWeb(webPayload);
      if (!ok) {
        Alert.alert('Hata', 'Web ortamında PNG indirilemedi.');
      }
      return;
    }

    try {
      const { Asset, requestPermissionsAsync } = await import('expo-media-library');
      const { status } = await requestPermissionsAsync(true, ['photo']);
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Tasarımı kaydedebilmek için galeri yazma izni gereklidir.');
        return;
      }
      const uri = await captureHighResNativePng();
      await Asset.create(uri);
      Alert.alert('Başarılı!', 'Tasarımınız yüksek çözünürlüklü PNG olarak galeriye kaydedildi.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Bilinmeyen hata';
      Alert.alert('Hata', `Kaydedilirken hata oluştu: ${msg}`);
    }
  };

  const shareDesign = async () => {
    if (Platform.OS === 'web') {
      try {
        await shareDesignOnWeb(webPayload);
      } catch {
        // Kullanıcı paylaşım penceresini kapattıysa sessiz geç
      }
      return;
    }

    try {
      const uri = await captureHighResNativePng();
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png' });
      } else {
        Alert.alert('Bilgi', 'Bu cihazda sistem paylaşım menüsü kullanılamıyor.');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Bilinmeyen hata';
      Alert.alert('Hata', `Paylaşım hatası: ${msg}`);
    }
  };

  const exportHeight = studioMode === 'simple' && simpleTemplate === 'card' ? 640 : 1024;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      scrollEnabled={!isDraggingLayer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.inner}>
        {/* Mod Seçici */}
        <View style={styles.modeToggleContainer}>
          <TouchableOpacity
            style={[styles.modeToggleBtn, studioMode === 'simple' && styles.modeToggleActive]}
            onPress={() => setStudioMode('simple')}
          >
            <Ionicons
              name="color-wand-outline"
              size={16}
              color={studioMode === 'simple' ? '#3B82F6' : '#64748B'}
            />
            <Text
              style={[
                styles.modeToggleText,
                studioMode === 'simple' && styles.modeToggleTextActive,
              ]}
            >
              Basit Mod (Şablonlar)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeToggleBtn, studioMode === 'advanced' && styles.modeToggleActive]}
            onPress={() => setStudioMode('advanced')}
          >
            <Ionicons
              name="layers-outline"
              size={16}
              color={studioMode === 'advanced' ? '#3B82F6' : '#64748B'}
            />
            <Text
              style={[
                styles.modeToggleText,
                studioMode === 'advanced' && styles.modeToggleTextActive,
              ]}
            >
              Gelişmiş Mod (Tuval)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tasarım Önizleme Alanı */}
        <View style={styles.canvasContainer}>
          <DesignCaptureBox ref={captureRef} width={1024} height={exportHeight}>
            {studioMode === 'simple' ? (
              <SimpleLogoTemplates
                templateType={simpleTemplate}
                brandName={brandName}
                tagline={tagline}
                iconName={selectedIcon}
                primaryColor={simplePrimaryColor}
                backgroundColor={simpleBgColor}
                cleanExport={isCapturing}
              />
            ) : (
              <AdvancedCanvas
                canvasBg={advancedBg}
                elements={advancedElements}
                selectedId={selectedElementId}
                cleanExport={isCapturing}
                onSelectElement={setSelectedElementId}
                onBeginDrag={beginElementDrag}
                onDragElement={dragElementLive}
                onEndDrag={endElementDrag}
                onDragActiveChange={setIsDraggingLayer}
              />
            )}
          </DesignCaptureBox>
        </View>

        {/* Kaydetme & Paylaşma Butonları */}
        <View style={styles.exportBar}>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={saveDesignToGallery}
            disabled={isCapturing}
          >
            {isCapturing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="download" size={18} color="#FFFFFF" />
            )}
            <Text style={styles.exportBtnText}>
              {Platform.OS === 'web' ? 'PNG İndir' : 'Galeriye Kaydet'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.exportBtn, styles.shareBtn]}
            onPress={shareDesign}
            disabled={isCapturing}
          >
            <Ionicons name="share-social" size={18} color="#0F172A" />
            <Text style={[styles.exportBtnText, styles.shareBtnText]}>Paylaş</Text>
          </TouchableOpacity>
        </View>

        {/* BASİT MOD KONTROLLERİ */}
        {studioMode === 'simple' && (
          <View style={styles.controlSection}>
            <Text style={[styles.controlHeader, { marginTop: 0 }]}>Şablon Tipi</Text>
            <View style={styles.templateChips}>
              {TEMPLATE_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.chip, simpleTemplate === t.id && styles.chipActive]}
                  onPress={() => setSimpleTemplate(t.id)}
                >
                  <Text
                    style={[styles.chipText, simpleTemplate === t.id && styles.chipTextActive]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.controlHeader}>Metinler</Text>
            <TextInput
              style={styles.input}
              placeholder="Marka Adı (Örn: MERT TASARIM)"
              value={brandName}
              onChangeText={setBrandName}
              placeholderTextColor="#94A3B8"
            />
            <TextInput
              style={styles.input}
              placeholder="Slogan / Açıklama"
              value={tagline}
              onChangeText={setTagline}
              placeholderTextColor="#94A3B8"
            />

            {simpleTemplate !== 'monogram' && (
              <>
                <Text style={styles.controlHeader}>İkon Seç</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.iconScroll}
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <TouchableOpacity
                      key={ic}
                      style={[styles.iconChip, selectedIcon === ic && styles.iconChipActive]}
                      onPress={() => setSelectedIcon(ic)}
                    >
                      <Ionicons
                        name={ic}
                        size={22}
                        color={selectedIcon === ic ? '#3B82F6' : '#64748B'}
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            <Text style={styles.controlHeader}>Paletten Ana Rengi Seç</Text>
            <View style={styles.paletteInline}>
              {uniqueSwatches.map((c) => {
                const isActive = simplePrimaryColor.toUpperCase() === c.toUpperCase();
                return (
                  <TouchableOpacity
                    key={`pal-apply-${c}`}
                    style={[
                      styles.paletteCircleApply,
                      { backgroundColor: c },
                      isActive && styles.paletteCircleActive,
                    ]}
                    onPress={() => setSimplePrimaryColor(c)}
                  >
                    {isActive && (
                      <View
                        style={[
                          styles.activeSwatchDot,
                          { backgroundColor: getContrastTextColor(c) },
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.controlHeader}>Arka Plan</Text>
            <View style={styles.templateChips}>
              {[
                { label: 'Beyaz', color: '#FFFFFF' },
                { label: 'Koyu', color: '#0F172A' },
                { label: 'Açık Gri', color: '#F1F5F9' },
                { label: 'Ana Renk', color: simplePrimaryColor },
              ].map((bg) => {
                const isActive = simpleBgColor.toUpperCase() === bg.color.toUpperCase();
                return (
                  <TouchableOpacity
                    key={`bg-${bg.label}`}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setSimpleBgColor(bg.color)}
                  >
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {bg.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* GELİŞMİŞ MOD KONTROLLERİ */}
        {studioMode === 'advanced' && (
          <View style={styles.controlSection}>
            {/* Geri Al / İleri Al / Sıfırla Araç Çubuğu */}
            <View style={styles.historyToolbar}>
              <View style={styles.historyLeft}>
                <TouchableOpacity
                  style={[styles.historyBtn, !canUndo && styles.historyBtnDisabled]}
                  onPress={undo}
                  disabled={!canUndo}
                >
                  <Ionicons
                    name="arrow-undo"
                    size={16}
                    color={canUndo ? '#0F172A' : '#94A3B8'}
                  />
                  <Text style={[styles.historyBtnText, !canUndo && styles.historyBtnTextDisabled]}>
                    Geri Al
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.historyBtn, !canRedo && styles.historyBtnDisabled]}
                  onPress={redo}
                  disabled={!canRedo}
                >
                  <Ionicons
                    name="arrow-redo"
                    size={16}
                    color={canRedo ? '#0F172A' : '#94A3B8'}
                  />
                  <Text style={[styles.historyBtnText, !canRedo && styles.historyBtnTextDisabled]}>
                    İleri Al
                  </Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.resetBtn} onPress={resetAdvancedCanvas}>
                <Ionicons name="refresh" size={15} color="#64748B" />
                <Text style={styles.resetBtnText}>Sıfırla</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.controlHeader}>Tuvale Katman Ekle</Text>
            <View style={styles.layerAddBar}>
              <TouchableOpacity style={styles.layerAddBtn} onPress={() => addElement('text')}>
                <Ionicons name="text" size={18} color="#0F172A" />
                <Text style={styles.layerAddText}>Metin</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.layerAddBtn} onPress={() => addElement('icon')}>
                <Ionicons name="star" size={18} color="#0F172A" />
                <Text style={styles.layerAddText}>İkon</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.layerAddBtn} onPress={() => addElement('circle')}>
                <Ionicons name="ellipse" size={18} color="#0F172A" />
                <Text style={styles.layerAddText}>Daire</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.layerAddBtn} onPress={() => addElement('square')}>
                <Ionicons name="square" size={18} color="#0F172A" />
                <Text style={styles.layerAddText}>Kare</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.layerAddBtn} onPress={() => addElement('line')}>
                <Ionicons name="remove-outline" size={20} color="#0F172A" />
                <Text style={styles.layerAddText}>Çizgi</Text>
              </TouchableOpacity>
            </View>

            {/* Seçili Katman Düzenleyici */}
            {selectedElement ? (
              <View style={styles.elementEditorCard}>
                <View style={styles.elementEditorHeader}>
                  <Text style={styles.elementEditorTitle}>
                    {ELEMENT_TYPE_LABELS[selectedElement.type] || 'Seçili Katman'}
                  </Text>
                  <View style={styles.layerOrderActions}>
                    <TouchableOpacity
                      style={styles.smallActionBtn}
                      onPress={sendSelectedBackward}
                      accessibilityLabel="Arkaya gönder"
                    >
                      <Ionicons name="chevron-down" size={18} color="#334155" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.smallActionBtn}
                      onPress={bringSelectedForward}
                      accessibilityLabel="Öne getir"
                    >
                      <Ionicons name="chevron-up" size={18} color="#334155" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.smallActionBtn, styles.deleteActionBtn]}
                      onPress={deleteSelectedElement}
                      accessibilityLabel="Katmanı sil"
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Metin Katmanı İçerik & Kalınlık Düzenleyici */}
                {selectedElement.type === 'text' && (
                  <View style={styles.typeSpecificBox}>
                    <Text style={styles.subLabel}>Metin İçeriği</Text>
                    <TextInput
                      style={styles.input}
                      value={selectedElement.content ?? ''}
                      onChangeText={(val) => updateSelectedElement({ content: val })}
                      placeholder="Katman metni girin"
                      placeholderTextColor="#94A3B8"
                    />
                    <TouchableOpacity
                      style={[styles.chip, selectedElement.bold && styles.chipActive]}
                      onPress={() => updateSelectedElement({ bold: !selectedElement.bold })}
                    >
                      <Text
                        style={[styles.chipText, selectedElement.bold && styles.chipTextActive]}
                      >
                        {selectedElement.bold ? 'Kalın Yazı: Açık' : 'Kalın Yazı: Kapalı'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* İkon Katmanı İkon Seçici */}
                {selectedElement.type === 'icon' && (
                  <View style={styles.typeSpecificBox}>
                    <Text style={styles.subLabel}>Katman İkonunu Değiştir</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.iconScroll}
                    >
                      {AVAILABLE_ICONS.map((ic) => (
                        <TouchableOpacity
                          key={`adv-ic-${ic}`}
                          style={[
                            styles.iconChip,
                            selectedElement.name === ic && styles.iconChipActive,
                          ]}
                          onPress={() => updateSelectedElement({ name: ic })}
                        >
                          <Ionicons
                            name={ic}
                            size={20}
                            color={selectedElement.name === ic ? '#3B82F6' : '#64748B'}
                          />
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Kare Katmanı Köşe Yuvarlatma */}
                {selectedElement.type === 'square' && (
                  <View style={styles.typeSpecificBox}>
                    <TouchableOpacity
                      style={[styles.chip, selectedElement.rounded && styles.chipActive]}
                      onPress={() => updateSelectedElement({ rounded: !selectedElement.rounded })}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selectedElement.rounded && styles.chipTextActive,
                        ]}
                      >
                        {selectedElement.rounded ? 'Yuvarlatılmış Köşe' : 'Keskin Köşe'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <Text style={styles.dragHintText}>
                  Tuvalde sürükleyerek taşıyabilir veya oklarla hassas hizalama yapabilirsiniz.
                </Text>

                <View style={styles.transformRow}>
                  <View style={styles.transformCol}>
                    <Text style={styles.subLabel}>Hassas Konum</Text>
                    <View style={styles.dpad}>
                      <TouchableOpacity
                        style={styles.dpadBtn}
                        onPress={() => moveSelectedElement(0, -8)}
                      >
                        <Ionicons name="arrow-up" size={18} color="#0F172A" />
                      </TouchableOpacity>
                      <View style={styles.dpadMiddleRow}>
                        <TouchableOpacity
                          style={styles.dpadBtn}
                          onPress={() => moveSelectedElement(-8, 0)}
                        >
                          <Ionicons name="arrow-back" size={18} color="#0F172A" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.dpadBtn}
                          onPress={() => moveSelectedElement(8, 0)}
                        >
                          <Ionicons name="arrow-forward" size={18} color="#0F172A" />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        style={styles.dpadBtn}
                        onPress={() => moveSelectedElement(0, 8)}
                      >
                        <Ionicons name="arrow-down" size={18} color="#0F172A" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.transformCol}>
                    <Text style={styles.subLabel}>Boyut ({selectedElement.size}px)</Text>
                    <View style={styles.resizeRow}>
                      <TouchableOpacity
                        style={styles.resizeBtn}
                        onPress={() => resizeSelectedElement(-5)}
                      >
                        <Ionicons name="remove" size={18} color="#0F172A" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.resizeBtn}
                        onPress={() => resizeSelectedElement(5)}
                      >
                        <Ionicons name="add" size={18} color="#0F172A" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <Text style={styles.subLabel}>Katman Rengi</Text>
                <View style={styles.paletteInline}>
                  {layerColorOptions.map((c) => {
                    const isActive = selectedElement.color.toUpperCase() === c.toUpperCase();
                    return (
                      <TouchableOpacity
                        key={`adv-c-${c}`}
                        style={[
                          styles.paletteCircleApply,
                          { backgroundColor: c },
                          isActive && styles.paletteCircleActive,
                        ]}
                        onPress={() => updateSelectedElement({ color: c })}
                      >
                        {isActive && (
                          <View
                            style={[
                              styles.activeSwatchDot,
                              { backgroundColor: getContrastTextColor(c) },
                            ]}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ) : (
              <Text style={styles.noSelectionText}>
                Düzenlemek istediğiniz katmana tuval üzerinde dokunun (seçimi kaldırmak için boş
                alana dokunun).
              </Text>
            )}

            <Text style={styles.controlHeader}>Tuval Arka Planı</Text>
            <View style={styles.paletteInline}>
              {layerColorOptions.map((c) => {
                const isActive = advancedBg.toUpperCase() === c.toUpperCase();
                return (
                  <TouchableOpacity
                    key={`adv-bg-${c}`}
                    style={[
                      styles.paletteCircleApply,
                      { backgroundColor: c },
                      isActive && styles.paletteCircleActive,
                    ]}
                    onPress={() => setAdvancedBg(c)}
                  >
                    {isActive && (
                      <View
                        style={[
                          styles.activeSwatchDot,
                          { backgroundColor: getContrastTextColor(c) },
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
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
  },
  modeToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  modeToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  modeToggleActive: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  modeToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  modeToggleTextActive: {
    color: '#0F172A',
  },
  canvasContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  exportBar: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 10,
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 13,
    borderRadius: 14,
    gap: 8,
  },
  shareBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  shareBtnText: {
    color: '#0F172A',
  },
  controlSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  controlHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 16,
  },
  templateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
  },
  chipActive: {
    backgroundColor: '#0F172A',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 8,
    fontWeight: '600',
  },
  iconScroll: {
    gap: 10,
    paddingVertical: 4,
  },
  iconChip: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconChipActive: {
    backgroundColor: '#DBEAFE',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  paletteInline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  paletteCircleApply: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paletteCircleActive: {
    borderColor: '#0F172A',
    borderWidth: 2.5,
    transform: [{ scale: 1.1 }],
  },
  activeSwatchDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  historyToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  historyLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  historyBtnDisabled: {
    opacity: 0.5,
  },
  historyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  historyBtnTextDisabled: {
    color: '#94A3B8',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  layerAddBar: {
    flexDirection: 'row',
    gap: 6,
  },
  layerAddBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 4,
  },
  layerAddText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  elementEditorCard: {
    marginTop: 14,
    padding: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  elementEditorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  elementEditorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  layerOrderActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteActionBtn: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  typeSpecificBox: {
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  dragHintText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 6,
  },
  transformRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 8,
  },
  transformCol: {
    flex: 1,
    alignItems: 'center',
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6,
    marginTop: 6,
  },
  dpad: {
    alignItems: 'center',
    gap: 6,
  },
  dpadMiddleRow: {
    flexDirection: 'row',
    gap: 14,
  },
  dpadBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resizeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  resizeBtn: {
    width: 44,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noSelectionText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginVertical: 14,
    fontStyle: 'italic',
  },
});
