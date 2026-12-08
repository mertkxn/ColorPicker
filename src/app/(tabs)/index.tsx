import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ColorInspector from '@/components/ColorInspector';
import PaletteBar from '@/components/PaletteBar';
import PixelLoupe from '@/components/PixelLoupe';
import { useColorCraft } from '@/context/ColorCraftContext';
import {
  getPixelColorAt,
  getPixelGridAt,
  hasDecodedImage,
  mapCoverTouchToRelative,
} from '@/utils/imageColorExtractor';

export default function ColorPickerScreen() {
  const {
    imageUri,
    isAnalyzingImage,
    dominantColors,
    selectedColor,
    savedColors,
    setSelectedColor,
    toggleSaveColor,
    loadNewImage,
    applyColorToDesign,
  } = useColorCraft();
  const router = useRouter();

  const handleUseInDesign = (color: string) => {
    applyColorToDesign(color);
    router.push('/studio');
  };

  const [boxSize, setBoxSize] = useState({ width: 340, height: 260 });
  const [touchPos, setTouchPos] = useState({ x: 0, y: 0 });
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const [loupeGrid, setLoupeGrid] = useState<string[][] | null>(null);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.9,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await loadNewImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Hata', 'Görsel seçilirken bir sorun oluştu.');
      console.warn(err);
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      await pickImage();
      return;
    }
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Fotoğraf çekebilmek için kamera izni vermeniz gerekir.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.9,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await loadNewImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Hata', 'Kamera açılırken bir sorun oluştu.');
      console.warn(err);
    }
  };

  const handleBoxLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setBoxSize({ width, height });
    }
  };

  const sampleTouchPoint = (event: GestureResponderEvent) => {
    if (!imageUri || isAnalyzingImage || !hasDecodedImage()) return;

    const { locationX, locationY } = event.nativeEvent;
    const clampedX = Math.max(0, Math.min(boxSize.width, locationX));
    const clampedY = Math.max(0, Math.min(boxSize.height, locationY));

    const { relX, relY } = mapCoverTouchToRelative(
      clampedX,
      clampedY,
      boxSize.width,
      boxSize.height
    );

    setTouchPos({ x: clampedX, y: clampedY });
    setIsLoupeActive(true);

    const pixel = getPixelColorAt(relX, relY);
    if (pixel?.hex) {
      setSelectedColor(pixel.hex);
    }
    setLoupeGrid(getPixelGridAt(relX, relY, 3, 2));
  };

  const closeLoupe = () => {
    setIsLoupeActive(false);
  };

  const canInteractWithImage = Boolean(imageUri) && !isAnalyzingImage;
  const isCurrentSaved = savedColors.includes(selectedColor.toUpperCase());

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      scrollEnabled={!isLoupeActive}
    >
      <View style={styles.inner}>
        <View style={styles.photoActions}>
          <TouchableOpacity
            style={styles.photoBtn}
            onPress={pickImage}
            disabled={isAnalyzingImage}
          >
            <Ionicons name="images" size={20} color="#0F172A" />
            <Text style={styles.photoBtnText}>Galeriden Seç</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.photoBtn, styles.photoBtnPrimary]}
            onPress={takePhoto}
            disabled={isAnalyzingImage}
          >
            <Ionicons name="camera" size={20} color="#FFFFFF" />
            <Text style={[styles.photoBtnText, styles.photoBtnPrimaryText]}>Fotoğraf Çek</Text>
          </TouchableOpacity>
        </View>

        <View
          style={styles.imageCard}
          onLayout={handleBoxLayout}
          onStartShouldSetResponder={() => canInteractWithImage}
          onMoveShouldSetResponder={() => canInteractWithImage}
          onResponderTerminationRequest={() => false}
          onResponderGrant={sampleTouchPoint}
          onResponderMove={sampleTouchPoint}
          onResponderRelease={closeLoupe}
          onResponderTerminate={closeLoupe}
        >
          {imageUri ? (
            <View pointerEvents="none" style={styles.imagePreview}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
            </View>
          ) : (
            <TouchableOpacity
              style={styles.placeholderBox}
              onPress={pickImage}
              activeOpacity={0.8}
            >
              <Ionicons name="image-outline" size={52} color="#94A3B8" />
              <Text style={styles.placeholderTitle}>Fotoğraf Yükleyin</Text>
              <Text style={styles.placeholderText}>
                Piksel hassasiyetinde büyüteçle renk seçmek ve otomatik palet çıkarmak için bir
                görsel seçin.
              </Text>
            </TouchableOpacity>
          )}

          {isAnalyzingImage && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={styles.loadingText}>Görsel pikselleri analiz ediliyor...</Text>
            </View>
          )}

          {isLoupeActive && canInteractWithImage && (
            <PixelLoupe
              x={touchPos.x}
              y={touchPos.y}
              boxWidth={boxSize.width}
              boxHeight={boxSize.height}
              color={selectedColor}
              pixelGrid={loupeGrid}
            />
          )}
        </View>

        {canInteractWithImage && (
          <Text style={styles.touchHint}>
            İpucu: Büyüteçle piksel seçmek için fotoğrafın üzerinde parmağınızı gezdirin.
          </Text>
        )}

        <ColorInspector
          color={selectedColor}
          isSaved={isCurrentSaved}
          onToggleSaveColor={toggleSaveColor}
          onUseInDesign={handleUseInDesign}
        />

        <PaletteBar
          dominantColors={dominantColors}
          savedColors={savedColors}
          activeColor={selectedColor}
          onSelectColor={setSelectedColor}
        />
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
  photoActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  photoBtnPrimary: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  photoBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  photoBtnPrimaryText: {
    color: '#FFFFFF',
  },
  imageCard: {
    width: '100%',
    height: 270,
    backgroundColor: '#E2E8F0',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
  },
  placeholderText: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
    lineHeight: 19,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 30,
  },
  loadingText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginTop: 10,
  },
  touchHint: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});
