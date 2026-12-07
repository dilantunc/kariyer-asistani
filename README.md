# Kariyer Asistanı

İş ilanlarını profilimle karşılaştıran, eşleşme oranı çıkaran, ilana göre ATS uyumlu CV hazırlayan ve günlük çalışmamı takip eden kişisel web uygulaması.

**Canlı:** https://kariyer-asistani-nine.vercel.app

> Durum: geliştirme aşamasında. Yol haritası için [docs/ROADMAP.md](docs/ROADMAP.md).

## Özellikler

| Özellik | Durum |
|---|---|
| Günlük çalışma kaydı, seri (streak) ve haftalık toplam | ✅ |
| GitHub'a commit atılan günlerin seriye otomatik sayılması | ✅ |
| Ana profil (tüm çıktıların tek kaynağı) | ✅ |
| İlan analizi ve eşleşme yüzdesi (Gemini API) | ✅ |
| İlana göre CV uyarlama ve DOCX çıktı | ⏳ |
| Kayıtların Supabase'e taşınması | ⏳ |
| Kayıt girilmeyen günlerde hatırlatma | ⏳ |

## Teknolojiler

Next.js (App Router) · TypeScript · TailwindCSS · Gemini API · Supabase (planlanan)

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

## Eşleşme puanı nasıl hesaplanıyor?

1. Gemini ilandaki şartları **zorunlu** ve **tercih edilen** olarak ayırır; her şart için profilde karşılık varsa profilden birebir alıntı verir.
2. Kod, alıntının profilde gerçekten geçtiğini doğrular; geçmiyorsa şart eksik sayılır.
3. Puan = zorunluların karşılanma oranı × 0,7 + tercih edilenlerin oranı × 0,3.
4. Öneri: puan ≥ 70 ve zorunluların ≥ %60'ı karşılanıyorsa *Başvur*, ≥ 50 ise *Dikkatli başvur*, altıysa *Başvurma*.

## İlke

Uygulama profilde olmayan hiçbir deneyim, beceri veya başarıyı CV'ye eklemez.
