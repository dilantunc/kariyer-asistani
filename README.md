# Kariyer Asistanı

İş ilanlarını profilimle karşılaştıran, eşleşme oranı çıkaran, ilana göre ATS uyumlu CV hazırlayan ve günlük çalışmamı takip eden kişisel web uygulaması.

> Durum: geliştirme aşamasında. Yol haritası için [docs/ROADMAP.md](docs/ROADMAP.md).

## Özellikler

| Özellik | Durum |
|---|---|
| Günlük çalışma kaydı, seri (streak) ve haftalık toplam | ✅ |
| GitHub'a commit atılan günlerin seriye otomatik sayılması | ✅ |
| Ana profil (tüm çıktıların tek kaynağı) | ✅ |
| İlan analizi ve eşleşme yüzdesi (Gemini API) | ⏳ |
| İlana göre CV uyarlama ve DOCX çıktı | ⏳ |
| Kayıtların Supabase'e taşınması | ⏳ |
| Kayıt girilmeyen günlerde hatırlatma | ⏳ |

## Teknolojiler

Next.js (App Router) · TypeScript · TailwindCSS · Gemini API (planlanan) · Supabase (planlanan)

## Çalıştırma

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Tarayıcıda http://localhost:3000 adresini aç.

## Proje yapısı

```
src/
  app/            sayfalar (calisma, ilan-analizi, cv, profil)
  components/     ortak bileşenler
  data/           profile.json — ana profil
  lib/            tipler, seri hesabı, kayıt deposu
docs/ROADMAP.md   haftalık plan
```

## İlke

Uygulama profilde olmayan hiçbir deneyim, beceri veya başarıyı CV'ye eklemez.
