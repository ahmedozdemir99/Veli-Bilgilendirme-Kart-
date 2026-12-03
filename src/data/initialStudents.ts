import type { StudentRecord } from "../types";

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: "stu-1",
    studentName: "Zeynep Karahan",
    parentName: "Ayşe Karahan",
    grade: "8-A · LGS Hazırlık",
    teacherName: "Elif Demir",
    subjectOrBranch: "Sınıf Rehberliği & Matematik",
    netHistory: [
      { week: "11. Hf", net: 58.5 },
      { week: "12. Hf", net: 61.0 },
      { week: "13. Hf", net: 63.25 },
      { week: "14. Hf", net: 67.5 },
    ],
    observation: {
      weekLabel: "14. Hafta · 30 Kasım - 4 Aralık",
      homework: {
        completed: 5,
        total: 5,
        note: "Matematik ve Fen fasikülleri eksiksiz ve temiz şekilde teslim edildi.",
      },
      exam: {
        examName: "Aralık 1. Kurumsal LGS Denemesi",
        currentNet: 67.5,
        maxNet: 90,
        previousNet: 63.25,
        strongSubject: "Türkçe ve Fen Bilimleri",
        focusSubject: "Matematik yeni nesil oran-orantı soruları",
      },
      participation: {
        level: "Çok Aktif",
        attendance: "5/5 gün tam devam",
        note: "Ders içi soru çözümlerinde gönüllü tahtaya kalktı, arkadaşlarına da yardımcı oldu.",
      },
      tone: "Samimi ve Destekleyici",
      teacherRawNote:
        "Bu hafta özellikle paragraf hızında çok güzel bir sıçrama yaptı. Matematikte işlem hatası azalırsa 70+ nete çok yakın.",
    },
    lastBulletin: {
      headline: "Düzenli Çalışma ile Netlerde +4.25 Puanlık Güçlü Yükseliş",
      parentGreeting:
        "Sayın Ayşe Karahan, Zeynep bu hafta hem ders içi enerjisi hem de planlı çalışmasıyla sınıfımıza güzel bir örnek oldu. Geçen haftaya kıyasla deneme performansında belirgin bir ivme yakaladık.",
      homeworkSummary:
        "Haftalık verilen 5 ödevin tamamını eksiksiz ve özenli biçimde teslim etti. Özellikle fen ve matematik fasiküllerindeki düzenli çalışma disiplini öğrenme kalıcılığını artırıyor.",
      examSummary:
        "Aralık 1. Kurumsal LGS Denemesi'nde 67.50 nete ulaşarak geçen haftaki 63.25 netinin üzerine +4.25 net ekledi. Türkçe ve Fen Bilimleri oldukça sağlam ilerlerken, Matematik yeni nesil oran-orantı sorularında biraz daha pratik yapmamız faydalı olacak.",
      participationSummary:
        "Haftanın tüm günlerinde derse eksiksiz katıldı ve söz hakkı alarak çözümlere aktif katkı sundu. Odaklanma süresi ve sınıf içi uyumu oldukça yüksek.",
      homeActionTip:
        "Bu hafta evde 3 akşam sadece 15 dakika ayırıp çözülemeyen 4-5 yeni nesil matematik sorusunu birlikte sesli okumasını teşvik edebilirsiniz; soru kökünü sakin okumak hızını ve doğruluğunu hemen artıracaktır.",
      whatsappMessage:
        "Sayın Ayşe Karahan, Zeynep'in 14. hafta gelişim özeti hazır:\n\n• Ödev Takibi: 5/5 ödev eksiksiz tamamlandı.\n• Deneme Neti: 67.50 / 90 (+4.25 net artış).\n• Katılım: Çok aktif, tam devam.\n\nTürkçe ve Fen alanındaki istikrarı çok sevindirici; Matematik yeni nesil sorularda soru kökünü sakin okuma pratiğiyle 70+ bandına çok yaklaştık. Evde haftada 3 akşam 15 dakikalık kısa soru okuma desteği harika olur. Emekleriniz için teşekkür ederiz.",
    },
    lastGeneratedAt: "2026-12-03T10:30:00.000Z",
  },
  {
    id: "stu-2",
    studentName: "Kerem Yılmaz",
    parentName: "Murat Yılmaz",
    grade: "8-A · LGS Hazırlık",
    teacherName: "Elif Demir",
    subjectOrBranch: "Sınıf Rehberliği & Matematik",
    netHistory: [
      { week: "11. Hf", net: 49.0 },
      { week: "12. Hf", net: 51.5 },
      { week: "13. Hf", net: 50.25 },
      { week: "14. Hf", net: 52.75 },
    ],
    observation: {
      weekLabel: "14. Hafta · 30 Kasım - 4 Aralık",
      homework: {
        completed: 3,
        total: 5,
        note: "3 ödev tamamlandı, Çarşamba ve Cuma verilen tekrar testleri yarım kaldı.",
      },
      exam: {
        examName: "Aralık 1. Kurumsal LGS Denemesi",
        currentNet: 52.75,
        maxNet: 90,
        previousNet: 50.25,
        strongSubject: "İnkılap Tarihi ve Türkçe",
        focusSubject: "Sayısal bölümde süre yönetimi ve dikkat",
      },
      participation: {
        level: "Gelişime Açık",
        attendance: "5/5 gün tam devam",
        note: "İlk derslerde çok ilgili fakat öğleden sonraki etütlerde dikkati çabuk dağılıyor.",
      },
      tone: "Motive Edici",
      teacherRawNote:
        "Potansiyeli yüksek ama ödevleri son güne bırakınca yoruluyor. Küçük günlük hedeflerle çok daha iyi olur.",
    },
    lastBulletin: null,
    lastGeneratedAt: null,
  },
  {
    id: "stu-3",
    studentName: "Defne Aksoy",
    parentName: "Selin Aksoy",
    grade: "7-B · Ortaokul",
    teacherName: "Elif Demir",
    subjectOrBranch: "Matematik & Mentörlük",
    netHistory: [
      { week: "11. Hf", net: 41.0 },
      { week: "12. Hf", net: 43.5 },
      { week: "13. Hf", net: 44.0 },
      { week: "14. Hf", net: 44.5 },
    ],
    observation: {
      weekLabel: "14. Hafta · 30 Kasım - 4 Aralık",
      homework: {
        completed: 4,
        total: 5,
        note: "Hafta içi ödevlerini zamanında getirdi, bir konu kavrama föyünde takıldığı yerleri sordu.",
      },
      exam: {
        examName: "7. Sınıf Kazanım İzleme Denemesi",
        currentNet: 44.5,
        maxNet: 60,
        previousNet: 44.0,
        strongSubject: "Cebirsel İfadeler",
        focusSubject: "Rasyonel sayılarla çok adımlı işlemler",
      },
      participation: {
        level: "Aktif",
        attendance: "4/5 gün (1 gün izinli)",
        note: "Anlamadığı adımları çekinmeden sorması bu haftanın en olumlu gelişimiydi.",
      },
      tone: "Samimi ve Destekleyici",
      teacherRawNote:
        "Soru sorma cesareti çok arttı, bu özgüveni denemelere de yavaş yavaş yansıyor.",
    },
    lastBulletin: null,
    lastGeneratedAt: null,
  },
  {
    id: "stu-4",
    studentName: "Arda Çelik",
    parentName: "Hakan Çelik",
    grade: "11-C · Sayısal",
    teacherName: "Elif Demir",
    subjectOrBranch: "TYT Takip & Danışmanlık",
    netHistory: [
      { week: "11. Hf", net: 71.0 },
      { week: "12. Hf", net: 74.25 },
      { week: "13. Hf", net: 72.0 },
      { week: "14. Hf", net: 76.5 },
    ],
    observation: {
      weekLabel: "14. Hafta · 30 Kasım - 4 Aralık",
      homework: {
        completed: 6,
        total: 6,
        note: "Tüm TYT soru bankası haftalık hedefleri kontrol edildi ve onaylandı.",
      },
      exam: {
        examName: "TYT Genel Tarama 4",
        currentNet: 76.5,
        maxNet: 120,
        previousNet: 72.0,
        strongSubject: "TYT Matematik ve Fizik",
        focusSubject: "Paragraf hız ve Sosyal Bilimler kavram tekrarı",
      },
      participation: {
        level: "Çok Aktif",
        attendance: "5/5 gün tam devam",
        note: "Problem çözüm kamplarında örnek çözümleri arkadaşlarına da anlattı.",
      },
      tone: "Resmi ve Yapılandırılmış",
      teacherRawNote:
        "Geçen haftaki düşüşü soğukkanlılıkla analiz edip hızlı toparladı.",
    },
    lastBulletin: null,
    lastGeneratedAt: null,
  },
];
