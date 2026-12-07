# Yol Haritası

Tempo: günde ~1 saat. Her hafta sonunda çalışan bir sürüm GitHub'a gönderilir.

## Hafta 1: İskelet ve günlük çalışma
- [x] Next.js + TypeScript + Tailwind kurulumu
- [x] Günlük çalışma sayfası (kayıt, seri, haftalık toplam)
- [x] Ana profil (`src/data/profile.json`, LinkedIn ile birebir) ve profil sayfası
- [x] GitHub commit günlerinin seriye otomatik sayılması
- [x] GitHub'a ilk gönderim
- [x] Vercel'e yükle: https://kariyer-asistani-nine.vercel.app

## Hafta 2: İlan analizi
- [x] Gemini API anahtarı ve sunucu tarafı API route (`/api/analiz`)
- [x] İlandan gereksinimleri yapılandırılmış JSON olarak ayıklama
- [x] Profille karşılaştırma, alıntı doğrulaması ve eşleşme formülü (%70 zorunlu / %30 tercih edilen)
- [x] Sonuç ekranı: eşleşen ve eksik şartlar, başvuru önerisi
- [ ] Gerçek ilanlarla test

## Hafta 3: CV uyarlama
- [ ] İlana göre deneyim ve proje seçimi / sıralama
- [ ] DOCX üretimi (`docx` paketi), tek sayfa ATS şablonu

## Hafta 4: Kalıcı veri
- [ ] Supabase tablosu ve `StudyStore` için Supabase uygulaması
- [ ] Analiz geçmişinin kaydedilmesi

## Hafta 5: Hatırlatma ve son dokunuşlar
- [ ] Kayıt girilmeyen günlerde hatırlatma
- [ ] README'ye ekran görüntüleri, kısa demo
