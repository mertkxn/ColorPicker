# ColorCraft - Mobil Renk Seçici & Logo Tasarım Stüdyosu 🎨

Fotoğraflardan renk analizi yaparak renk teorisine uygun paletler çıkaran ve bu renklerle anında profesyonel logolar ve tasarımlar üretmeyi sağlayan, **Expo Router + TypeScript (Expo SDK 58)** mimarisiyle geliştirilmiş çapraz platform (iOS, Android ve Web) mobil uygulama.

## ✨ Öne Çıkan Özellikler

### 1. 📸 Hassas Renk Seçici (Color Picker)
* **Kamera & Galeri Entegrasyonu:** Anlık çekilen veya galeriden seçilen görselleri (JPEG, PNG, HEIC, WebP) otomatik optimize ederek analiz eder.
* **Gerçek Piksel Yakınlaştırmalı Büyüteç (7x7 Loupe):** Görselin üzerine dokunup parmağınızı gezdirdiğinizde komşu pikselleri yakınlaştırarak gösterir ve kırpma oranını (`cover`) hesaba katarak tam piksel rengini okur.
* **Akıllı Palet Çıkarımı & Favoriler:** Fotoğraftaki en baskın 6 rengi çıkarır; beğendiğiniz renkleri favorilere kaydedebilirsiniz.
* **Renk Kodları:** HEX, RGB ve HSL kodlarını tek dokunuşla panoya kopyalama.
* **Renk Teorisi & Harmoni:** Tamamlayıcı (Zıt), Benzer (Analogous), Üçlü (Triadic) ve açık/koyu ton varyasyonları.

### 2. 🎨 Logo & Tasarım Stüdyosu (İki Mod Seçeneği)
* **Basit Mod (Şablonlar):**
  * *Minimal İkon Logo*, *Modern Monogram Logo (Çok kelimeli & Türkçe karakter destekli)*, *Rozet / Amblem (Badge)* ve *Kartvizit / Sosyal Medya Kartı*.
  * Arka plan ile ana renk çakıştığında otomatik kontrast koruması.
* **Gelişmiş Mod (Serbest Tuval):**
  * **Katman Yönetimi:** Metin, İkon, Daire, Kare ve Çizgi ekleme; katman sırasını öne/arkaya taşıma ve silme.
  * **Tam Düzenleme:** Seçili metin içeriğini ve kalınlığını değiştirme, ikon katmanının ikonunu seçme, kare köşe yuvarlatma.
  * **Sürükle-Bırak & Geri Alma:** Tuval üzerinde parmakla doğrudan sürükleme, D-pad ile hassas hizalama ve **Geri Al / İleri Al (Undo / Redo)** geçmişi.

### 3. 💾 Dışa Aktarma, Paylaşım & Kalıcılık
* **Temiz Yüksek Çözünürlüklü PNG (1024px):** Seçim çerçevesi olmadan mobilde doğrudan galeriye kaydetme, Web'de anında PNG indirme.
* **Paylaş:** Mobil sistem paylaşım menüsü ve Web Share API desteği.
* **Palet Kodları:** CSS Variables, Tailwind/Tema nesnesi, JSON ve HEX listesi olarak kopyalama.
* **Otomatik Kalıcılık:** Çıkarılan palet, favori renkler ve üzerinde çalışılan tasarımlar cihazda yerel olarak saklanır.

## 📂 Proje Yapısı

* `src/app/` — Expo Router dosya tabanlı ekranlar (`_layout.tsx`, `(tabs)/index.tsx`, `(tabs)/studio.tsx`, `(tabs)/export.tsx`)
* `src/components/` — Yeniden kullanılabilir arayüz bileşenleri (`PixelLoupe`, `ColorInspector`, `PaletteBar`, `SimpleLogoTemplates`, `AdvancedCanvas`, `AppHeader`)
* `src/context/` — Kalıcılık ve Undo/Redo destekli uygulama durumu (`ColorCraftContext.tsx`)
* `src/utils/` — Renk teorisi, piksel çözümleyici, yerel depolama ve Web Canvas PNG dışa aktarıcısı

## 🚀 Çalıştırma ve Doğrulama

```bash
npx expo install          # Bağımlılıkları kur
npm start                 # Geliştirme sunucusunu başlat (Expo Go veya Web)
npm run lint              # ESLint kontrolü
npm run typecheck         # TypeScript tip kontrolü
```

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakabilirsiniz.
