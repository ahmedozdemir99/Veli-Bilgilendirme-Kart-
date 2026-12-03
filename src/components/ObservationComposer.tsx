import { useState } from "react";
import { Calculator, CalendarPlus, Minus, Plus, RefreshCw } from "lucide-react";
import type {
  BulletinTone,
  ParticipationLevel,
  StudentRecord,
  WeeklyObservation,
} from "../types";

interface ObservationComposerProps {
  student: StudentRecord;
  isGenerating: boolean;
  onUpdateStudentMeta: (
    patch: Partial<
      Pick<
        StudentRecord,
        "studentName" | "parentName" | "grade" | "teacherName" | "subjectOrBranch"
      >
    >
  ) => void;
  onUpdateObservation: (next: WeeklyObservation) => void;
  onGenerate: () => void;
  onAdvanceWeek: () => void;
}

const PARTICIPATION_LEVELS: ParticipationLevel[] = [
  "Belirtilmedi",
  "Çok Aktif",
  "Aktif",
  "Gelişime Açık",
  "Desteklenmeli",
];

const TONE_OPTIONS: BulletinTone[] = [
  "Samimi ve Destekleyici",
  "Resmi ve Yapılandırılmış",
  "Motive Edici",
];

const QUICK_NOTES = [
  "Düzenli konu tekrarıyla hızla ilerliyor.",
  "Dikkat hatası azalırsa net artışı hızlanır.",
  "Söz hakkı alma ve soru sorma isteği arttı.",
  "Günlük kısa okuma rutini çok faydalı olur.",
];

export function ObservationComposer({
  student,
  isGenerating,
  onUpdateStudentMeta,
  onUpdateObservation,
  onGenerate,
  onAdvanceWeek,
}: ObservationComposerProps) {
  const obs = student.observation;

  const [showNetCalc, setShowNetCalc] = useState(false);
  const [correctCount, setCorrectCount] = useState(50);
  const [wrongCount, setWrongCount] = useState(9);
  const [penaltyRule, setPenaltyRule] = useState<3 | 4>(3);

  const updateHomework = (patch: Partial<WeeklyObservation["homework"]>) => {
    onUpdateObservation({
      ...obs,
      homework: { ...obs.homework, ...patch },
    });
  };

  const updateExam = (patch: Partial<WeeklyObservation["exam"]>) => {
    onUpdateObservation({
      ...obs,
      exam: { ...obs.exam, ...patch },
    });
  };

  const updateParticipation = (
    patch: Partial<WeeklyObservation["participation"]>
  ) => {
    onUpdateObservation({
      ...obs,
      participation: { ...obs.participation, ...patch },
    });
  };

  const hwRatio =
    obs.homework.total > 0
      ? Math.round((obs.homework.completed / obs.homework.total) * 100)
      : 0;

  const netDiff =
    obs.exam.previousNet !== null
      ? Number((obs.exam.currentNet - obs.exam.previousNet).toFixed(2))
      : null;

  const computedNet = Number(
    Math.max(0, correctCount - wrongCount / penaltyRule).toFixed(2)
  );

  const handleApplyCalculatedNet = () => {
    updateExam({ currentNet: computedNet });
    setShowNetCalc(false);
  };

  const handleAppendQuickNote = (snippet: string) => {
    const existing = obs.teacherRawNote.trim();
    if (existing.includes(snippet)) return;
    onUpdateObservation({
      ...obs,
      teacherRawNote: existing ? `${existing} ${snippet}` : snippet,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isGenerating) {
      e.preventDefault();
      onGenerate();
    }
  };

  return (
    <section
      aria-label="Haftalık gözlem veri girişi"
      onKeyDown={handleKeyDown}
      className="no-print bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-6"
    >
      {/* Section Header + Week Advance & Generate */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Haftalık Gözlem Girişi
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verileri düzenleyip tek tıkla kart oluşturun (Ctrl+Enter).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAdvanceWeek}
            disabled={isGenerating}
            title="Bu haftayı arşivle ve sonraki haftaya geç"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Yeni Haftaya Geç</span>
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`}
            />
            <span>
              {isGenerating
                ? "Oluşturuluyor..."
                : student.lastBulletin
                ? "Kartı Yenile"
                : "Bülten Oluştur"}
            </span>
          </button>
        </div>
      </div>

      {/* Student & Week Identity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Öğrenci Adı Soyadı
          </label>
          <input
            type="text"
            value={student.studentName}
            onChange={(e) =>
              onUpdateStudentMeta({ studentName: e.target.value })
            }
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Veli Adı
          </label>
          <input
            type="text"
            value={student.parentName}
            onChange={(e) =>
              onUpdateStudentMeta({ parentName: e.target.value })
            }
            placeholder="Örn. Ayşe Karahan"
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Sınıf / Grup
          </label>
          <input
            type="text"
            value={student.grade}
            onChange={(e) => onUpdateStudentMeta({ grade: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Hafta / Dönem Etiketi
          </label>
          <input
            type="text"
            value={obs.weekLabel}
            onChange={(e) =>
              onUpdateObservation({ ...obs, weekLabel: e.target.value })
            }
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* 1. Homework Section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            01. Haftalık Ödev Takibi
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            %{hwRatio} tamamlandı
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <span className="text-xs text-slate-600">Yapılan Ödev</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Yapılan ödevi azalt"
                onClick={() =>
                  updateHomework({
                    completed: Math.max(0, obs.homework.completed - 1),
                  })
                }
                className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center font-mono tabular-nums text-sm font-semibold text-slate-900">
                {obs.homework.completed}
              </span>
              <button
                type="button"
                aria-label="Yapılan ödevi artır"
                onClick={() =>
                  updateHomework({
                    completed: Math.min(
                      obs.homework.total,
                      obs.homework.completed + 1
                    ),
                  })
                }
                className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <span className="text-xs text-slate-600">Verilen Ödev</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Verilen ödevi azalt"
                onClick={() => {
                  const nextTotal = Math.max(1, obs.homework.total - 1);
                  updateHomework({
                    total: nextTotal,
                    completed: Math.min(obs.homework.completed, nextTotal),
                  });
                }}
                className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center font-mono tabular-nums text-sm font-semibold text-slate-900">
                {obs.homework.total}
              </span>
              <button
                type="button"
                aria-label="Verilen ödevi artır"
                onClick={() =>
                  updateHomework({ total: obs.homework.total + 1 })
                }
                className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <input
          type="text"
          value={obs.homework.note}
          onChange={(e) => updateHomework({ note: e.target.value })}
          placeholder="Ödev düzeni hakkında kısa gözlem (ör. Matematik föyleri eksiksiz...)"
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>

      <hr className="border-slate-100" />

      {/* 2. Practice Exam Net Section */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            02. Deneme Neti ve Konu Analizi
          </h2>
          <div className="flex items-center gap-3">
            {netDiff !== null && (
              <span
                className={`text-xs font-mono tabular-nums font-medium ${
                  netDiff > 0
                    ? "text-emerald-700"
                    : netDiff < 0
                    ? "text-rose-700"
                    : "text-slate-600"
                }`}
              >
                {netDiff > 0 ? `+${netDiff}` : netDiff} net
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowNetCalc((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>D/Y Net Hesapla</span>
            </button>
          </div>
        </div>

        {showNetCalc && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">
                Doğru / Yanlış Net Hesaplayıcı
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md">
                <button
                  type="button"
                  onClick={() => setPenaltyRule(3)}
                  className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                    penaltyRule === 3
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  3Y = 1D (LGS)
                </button>
                <button
                  type="button"
                  onClick={() => setPenaltyRule(4)}
                  className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                    penaltyRule === 4
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  4Y = 1D (TYT)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Doğru
                </label>
                <input
                  type="number"
                  min="0"
                  value={correctCount}
                  onChange={(e) =>
                    setCorrectCount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Yanlış
                </label>
                <input
                  type="number"
                  min="0"
                  value={wrongCount}
                  onChange={(e) =>
                    setWrongCount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCalculatedNet}
                className="px-3 py-1.5 text-xs font-semibold bg-teal-700 text-white rounded-md hover:bg-teal-800 whitespace-nowrap cursor-pointer"
              >
                Uygula ({computedNet})
              </button>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Deneme Sınavı Adı
          </label>
          <input
            type="text"
            value={obs.exam.examName}
            onChange={(e) => updateExam({ examName: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Bu Hafta Net
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              max={obs.exam.maxNet}
              value={obs.exam.currentNet}
              onChange={(e) =>
                updateExam({ currentNet: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Toplam Soru
            </label>
            <input
              type="number"
              min="1"
              value={obs.exam.maxNet}
              onChange={(e) =>
                updateExam({ maxNet: Math.max(1, Number(e.target.value) || 1) })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Önceki Net
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              value={obs.exam.previousNet ?? ""}
              onChange={(e) =>
                updateExam({
                  previousNet:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="Yok"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Güçlü Olduğu Ders / Alan
            </label>
            <input
              type="text"
              value={obs.exam.strongSubject}
              onChange={(e) => updateExam({ strongSubject: e.target.value })}
              placeholder="Örn. Türkçe ve Fen"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Desteklenecek Alan
            </label>
            <input
              type="text"
              value={obs.exam.focusSubject}
              onChange={(e) => updateExam({ focusSubject: e.target.value })}
              placeholder="Örn. Yeni nesil problem soruları"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* 3. Classroom Participation */}
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-slate-900">
          03. Ders İçi Katılım ve Devam
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg">
          {PARTICIPATION_LEVELS.map((level) => {
            const active = obs.participation.level === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => updateParticipation({ level })}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Devam Durumu
            </label>
            <input
              type="text"
              value={obs.participation.attendance}
              onChange={(e) =>
                updateParticipation({ attendance: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Sınıf İçi Gözlem
            </label>
            <input
              type="text"
              value={obs.participation.note}
              onChange={(e) => updateParticipation({ note: e.target.value })}
              placeholder="Söz alma, odaklanma, arkadaş ilişkisi..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* 4. Tone & Teacher Shorthand Note */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            04. İletişim Tonu ve Ek Not
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
          {TONE_OPTIONS.map((tone) => {
            const active = obs.tone === tone;
            return (
              <button
                key={tone}
                type="button"
                onClick={() => onUpdateObservation({ ...obs, tone })}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tone}
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Öğretmen Hızlı Notu (İsteğe bağlı)
          </label>
          <textarea
            rows={2}
            value={obs.teacherRawNote}
            onChange={(e) =>
              onUpdateObservation({ ...obs, teacherRawNote: e.target.value })
            }
            placeholder="Veliye özellikle iletmek istediğiniz kısa bir gözlem veya öneri yazın..."
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_NOTES.map((snippet) => (
              <button
                key={snippet}
                type="button"
                onClick={() => handleAppendQuickNote(snippet)}
                className="text-[11px] text-slate-600 hover:text-teal-800 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 rounded-md px-2 py-1 transition-colors cursor-pointer text-left"
              >
                + {snippet}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Primary CTA */}
      <button
        type="button"
        onClick={onGenerate}
        disabled={isGenerating}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
      >
        <RefreshCw
          className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`}
        />
        <span>
          {isGenerating
            ? "Veli Bilgilendirme Kartı Hazırlanıyor..."
            : "Tek Tıkla Veli Kartı Oluştur"}
        </span>
      </button>
    </section>
  );
}
