import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production" || process.argv.includes("--production");

interface GenerateBulletinBody {
  studentName: string;
  parentName?: string;
  grade: string;
  weekLabel: string;
  teacherName: string;
  subjectOrBranch: string;
  homework: {
    completed: number;
    total: number;
    note: string;
  };
  exam: {
    examName: string;
    currentNet: number;
    maxNet: number;
    previousNet: number | null;
    strongSubject: string;
    focusSubject: string;
  };
  participation: {
    level: string;
    attendance: string;
    note: string;
  };
  tone: string;
  teacherRawNote?: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string
) {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description:
                  "Kısa, pozitif ve net bir haftalık özet başlığı (en fazla 8 kelime).",
              },
              parentGreeting: {
                type: Type.STRING,
                description:
                  "Veliye hitap eden, haftanın genel tablosunu sade ve güven veren bir dille özetleyen 2-3 cümlelik giriş paragrafı.",
              },
              homeworkSummary: {
                type: Type.STRING,
                description:
                  "Ödev tamamlama oranı ve sorumluluk bilinci hakkında velinin kolayca anlayacağı 1-2 cümlelik değerlendirme.",
              },
              examSummary: {
                type: Type.STRING,
                description:
                  "Deneme neti, önceki haftaya göre değişim, güçlü ders ve gelişim alanını pedagojik ve yapıcı bir dille açıklayan 2 cümlelik özet.",
              },
              participationSummary: {
                type: Type.STRING,
                description:
                  "Ders içi katılım, odaklanma ve devam durumunu anlatan 1-2 cümlelik gözlem.",
              },
              homeActionTip: {
                type: Type.STRING,
                description:
                  "Velinin bu hafta evde çocuğa destek olmak için uygulayabileceği tek, somut, gerçekçi ve 10-15 dakikalık bir adım.",
              },
              whatsappMessage: {
                type: Type.STRING,
                description:
                  "WhatsApp üzerinden tek tıkla gönderilebilecek, satır boşluklarıyla kolay okunan, dengeli ve nazik veli mesajı metni.",
              },
            },
            required: [
              "headline",
              "parentGreeting",
              "homeworkSummary",
              "examSummary",
              "participationSummary",
              "homeActionTip",
              "whatsappMessage",
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error("Model boş yanıt döndürdü.");
      }
      return JSON.parse(rawText);
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/bulletin/generate", async (req, res) => {
    try {
      const body = req.body as Partial<GenerateBulletinBody>;
      if (!body || !body.studentName || !body.homework || !body.exam || !body.participation) {
        res.status(400).json({
          error: "Öğrenci adı, ödev, deneme neti ve katılım bilgileri zorunludur.",
        });
        return;
      }

      const ai = getGeminiClient();

      const hwRatio =
        body.homework.total > 0
          ? `${body.homework.completed}/${body.homework.total} (%${Math.round(
              (body.homework.completed / body.homework.total) * 100
            )})`
          : `${body.homework.completed} ödev`;

      const netDiff =
        body.exam.previousNet !== null && body.exam.previousNet !== undefined
          ? Number((body.exam.currentNet - body.exam.previousNet).toFixed(2))
          : null;

      const diffText =
        netDiff === null
          ? "Önceki deneme verisi girilmedi"
          : netDiff > 0
          ? `+${netDiff} net artış`
          : netDiff < 0
          ? `${netDiff} net düşüş`
          : "Önceki haftayla aynı net";

      const systemInstruction = `Sen deneyimli bir Türk rehber öğretmen ve eğitim iletişim uzmanısın.
Görevin: Öğretmenin girdiği haftalık öğrenci verilerini (ödev, deneme neti, ders içi katılım ve öğretmen notu) velinin kolayca okuyup anlayabileceği, kaygı yaratmayan, yapıcı, sade ve somut bir "Veli Bilgilendirme Kartı"na dönüştürmektir.

Kurallar:
- Karmaşık eğitim jargonu, puanlama terimleri veya robotik kalıplar kullanma.
- Eksik alanları bile suçlayıcı değil, gelişim fırsatı ve somut çözüm odaklı ifade et.
- Verilen sayıları (ödev adedi, net değeri, net değişimi) doğru aktar; asla sayı uydurma.
- Seçilen iletişim tonuna ("${body.tone || "Samimi ve Destekleyici"}") sadık kal.
- WhatsApp mesajı kısa paragraflar halinde, göz yormayan, doğrudan kopyalayıp göndermeye uygun olsun.`;

      const prompt = `Aşağıdaki haftalık gözlem verilerine göre veli bilgilendirme kartı içeriği oluştur:

Öğrenci: ${body.studentName}
Sınıf / Grup: ${body.grade || "Belirtilmedi"}
Veli Hitabı: ${body.parentName ? `Sayın ${body.parentName}` : "Değerli Velimiz"}
Hafta: ${body.weekLabel || "Bu Hafta"}
Öğretmen / Branş: ${body.teacherName || "Sınıf Öğretmeni"} (${body.subjectOrBranch || "Genel Takip"})
İletişim Tonu: ${body.tone || "Samimi ve Destekleyici"}

1. Ödev Durumu:
- Tamamlanan / Verilen: ${hwRatio}
- Ödev Gözlemi: ${body.homework.note || "Ek not belirtilmedi"}

2. Deneme Sınavı Performansı:
- Deneme Adı: ${body.exam.examName || "Haftalık Deneme"}
- Güncel Net: ${body.exam.currentNet} / ${body.exam.maxNet} (${diffText})
- Güçlü Olduğu Alan: ${body.exam.strongSubject || "Belirtilmedi"}
- Odaklanılacak Alan: ${body.exam.focusSubject || "Belirtilmedi"}

3. Ders İçi Katılım & Tutum:
- Katılım Düzeyi: ${body.participation.level}
- Devam Durumu: ${body.participation.attendance || "Belirtilmedi"}
- Ders İçi Gözlem: ${body.participation.note || "Ek not belirtilmedi"}

4. Öğretmenin Hızlı Notu:
${body.teacherRawNote?.trim() ? body.teacherRawNote.trim() : "Ek serbest not girilmedi."}
`;

      const bulletin = await generateWithRetry(ai, prompt, systemInstruction);
      res.json({ bulletin });
    } catch (error: unknown) {
      const errObj = error as { message?: string; status?: number };
      const message = errObj?.message || "Bilinmeyen bir hata oluştu.";

      if (message === "GEMINI_API_KEY_MISSING") {
        res.status(500).json({
          error:
            "Gemini API anahtarı yapılandırılmamış. Lütfen Ayarlar > Secrets panelinden GEMINI_API_KEY değerini kontrol edin.",
        });
        return;
      }

      if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID") || errObj?.status === 403 || errObj?.status === 400) {
        res.status(400).json({
          error:
            "API anahtarı doğrulanamadı. Lütfen Ayarlar > Secrets panelinden geçerli bir Gemini API anahtarı seçin.",
        });
        return;
      }

      if (message.includes("RESOURCE_EXHAUSTED") || errObj?.status === 429) {
        res.status(429).json({
          error:
            "İstek kotası geçici olarak doldu. Lütfen birkaç saniye sonra tekrar deneyin.",
        });
        return;
      }

      console.error("Gemini bulletin generation error:", error);
      res.status(502).json({
        error: `Bülten oluşturulurken sunucu hatası oluştu: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build çıktısı bulunamadı. Önce npm run build çalıştırın.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GelişimBülteni sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor.`);
  });
}

startServer();
