import ComingSoon from "@/components/ComingSoon";

export default function IlanAnaliziPage() {
  return (
    <ComingSoon
      title="İlan Analizi"
      plan={[
        "İlan metnini yapıştır",
        "Gemini ile zorunlu / tercih edilen becerileri ayıkla",
        "Profille karşılaştır, şeffaf formülle eşleşme yüzdesi hesapla",
        "Güçlü yönler, eksikler ve başvuru önerisi",
      ]}
    />
  );
}
