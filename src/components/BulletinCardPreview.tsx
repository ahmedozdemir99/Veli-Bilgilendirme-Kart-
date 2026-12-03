import { useState } from "react";
import {
  Archive,
  Check,
  Copy,
  Download,
  Edit3,
  MessageSquare,
  Printer,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Minus,
  AlertCircle,
} from "lucide-react";
import type { GeneratedBulletin, StudentRecord } from "../types";
import { NetSparkline } from "./NetSparkline";
import { downloadBulletinCardPng } from "../utils/cardExporter";

interface BulletinCardPreviewProps {
  student: StudentRecord;
  bulletin: GeneratedBulletin | null;
  isGenerating: boolean;
  errorMessage: string | null;
  onGenerate: () => void;
  onUpdateBulletin: (updated: GeneratedBulletin) => void;
  onSaveArchive: () => void;
  archiveSavedFeedback: boolean;
}

export function BulletinCardPreview({
  student,
  bulletin,
  isGenerating,
  errorMessage,
  onGenerate,
  onUpdateBulletin,
  onSaveArchive,
  archiveSavedFeedback,
}: BulletinCardPreviewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [showWhatsAppBox, setShowWhatsAppBox] = useState(false);
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);

  const { homework, exam, participation, tone } = student.observation;
  const hwPercent =
    homework.total > 0
      ? Math.round((homework.completed / homework.total) * 100)
      : 0;
  const netDiff =
    exam.previousNet !== null
      ? Number((exam.currentNet - exam.previousNet).toFixed(2))
      : null;

  const handleCopyWhatsApp = async () => {
    if (!bulletin) return;
    try {
      await navigator.clipboard.writeText(bulletin.whatsappMessage);
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2200);
    } catch {
      setShowWhatsAppBox(true);
    }
  };

  const handleDownloadPng = async () => {
    if (!bulletin) return;
    setIsDownloadingPng(true);
    try {
      await downloadBulletinCardPng(student, bulletin);
    } finally {
      setIsDownloadingPng(false);
    }
  };

  const handleFieldChange = (
    field: keyof GeneratedBulletin,
    value: string
  ) => {
    if (!bulletin) return;
    onUpdateBulletin({
      ...bulletin,
      [field]: value,
    });
  };

  if (isGenerating) {
    return (
      <section
        aria-label="Bülten oluşturuluyor"
        className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col gap-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="space-y-2 w-2/3">
            <div className="h-3.5 w-48 bg-slate-200 rounded animate-pulse" />
            <div className="h-6 w-72 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="h-8 w-28 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
        </div>
        <div className="space-y-3">
          <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-4 w-11/12 bg-slate-100 rounded animate-pulse" />
          <div className="h-4 w-4/5 bg-slate-100 rounded animate-pulse" />
        </div>
        <p className="text-sm text-teal-700 font-medium">
          {student.studentName} için haftalık veriler sade veli bültenine dönüştürülüyor...
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-800">Veli Kartı Önizleme</span>
          <span aria-hidden="true">·</span>
          <span>{student.studentName}</span>
          <span aria-hidden="true">·</span>
          <span>{tone}</span>
          {student.lastGeneratedAt && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {new Date(student.lastGeneratedAt).toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bulletin && (
            <>
              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isEditing
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? "Düzenlemeyi Bitir" : "Metni Düzenle"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedWhatsApp ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>WhatsApp Kopyala</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isDownloadingPng}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDownloadingPng ? "Hazırlanıyor..." : "PNG İndir"}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Yazdır</span>
              </button>

              <button
                type="button"
                onClick={onSaveArchive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {archiveSavedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Kaydedildi</span>
                  </>
                ) : (
                  <>
                    <Archive className="w-3.5 h-3.5" />
                    <span>Arşivle</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="no-print bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 text-sm text-rose-900"
        >
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-rose-950">Bülten oluşturulamadı</p>
            <p className="text-rose-800 mt-0.5">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={onGenerate}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-rose-200 text-rose-800 rounded-lg hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {/* Empty State when bulletin hasn't been generated yet */}
      {!bulletin ? (
        <section className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs text-slate-500">
                {student.grade} · {student.observation.weekLabel}
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                {student.studentName} — Veli Kartı Henüz Hazırlanmadı
              </h2>
            </div>
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tek Tıkla Veli Kartı Oluştur</span>
            </button>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Sol paneldeki haftalık ödev, deneme neti ve ders içi katılım verileri
            hazır. Tek tıkla velinin kolayca anlayabileceği sade, yapıcı bir
            bilgilendirme kartı ve WhatsApp mesajı oluşturabilirsiniz.
          </p>

          {/* Live Metric Snapshot before generation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-xs text-slate-500">Ödev Tamamlama</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {homework.completed} / {homework.total}
              </p>
              <p className="text-xs text-slate-600 mt-1">%{hwPercent} oranında teslim</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-xs text-slate-500">Deneme Neti</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {exam.currentNet} / {exam.maxNet}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {netDiff === null
                  ? "Önceki veri yok"
                  : netDiff > 0
                  ? `+${netDiff} net artış`
                  : netDiff < 0
                  ? `${netDiff} net düşüş`
                  : "Geçen haftayla aynı"}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-xs text-slate-500">Ders İçi Katılım</p>
              <p className="text-lg font-semibold text-slate-900 mt-1">
                {participation.level}
              </p>
              <p className="text-xs text-slate-600 mt-1">{participation.attendance}</p>
            </div>
          </div>
        </section>
      ) : (
        /* Populated Editorial Parent Bulletin Card */
        <article className="print-only-card bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="h-1.5 bg-teal-700 w-full" />

          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Card Header */}
            <header className="flex flex-col gap-2 border-b border-slate-100 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-teal-800">
                    {student.studentName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{student.grade}</span>
                  <span aria-hidden="true">·</span>
                  <span>{student.observation.weekLabel}</span>
                </div>
                <span>Veli: {student.parentName || "Değerli Velimiz"}</span>
              </div>

              {isEditing ? (
                <input
                  type="text"
                  value={bulletin.headline}
                  onChange={(e) => handleFieldChange("headline", e.target.value)}
                  className="text-xl sm:text-2xl font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              ) : (
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance leading-snug">
                  {bulletin.headline}
                </h2>
              )}
            </header>

            {/* 3-Column Tabular Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-slate-50/90 border border-slate-200/80 rounded-lg p-3.5 flex flex-col justify-between">
                <span className="text-xs text-slate-500">Ödev Tamamlama</span>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                    {homework.completed}/{homework.total}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      hwPercent >= 80
                        ? "text-emerald-700"
                        : hwPercent >= 60
                        ? "text-amber-700"
                        : "text-rose-700"
                    }`}
                  >
                    %{hwPercent} tamamlandı
                  </span>
                </div>
              </div>

              <div className="bg-slate-50/90 border border-slate-200/80 rounded-lg p-3.5 flex flex-col justify-between">
                <span className="text-xs text-slate-500">Deneme Neti</span>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                    {exam.currentNet}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    / {exam.maxNet}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs font-medium">
                  {netDiff === null ? (
                    <span className="text-slate-500">İlk kayıt</span>
                  ) : netDiff > 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-mono tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" />+{netDiff} net artış
                    </span>
                  ) : netDiff < 0 ? (
                    <span className="inline-flex items-center gap-1 text-rose-700 font-mono tabular-nums">
                      <TrendingDown className="w-3.5 h-3.5" />
                      {netDiff} net düşüş
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-600 font-mono tabular-nums">
                      <Minus className="w-3.5 h-3.5" />
                      Sabit net
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-slate-50/90 border border-slate-200/80 rounded-lg p-3.5 flex flex-col justify-between">
                <span className="text-xs text-slate-500">Ders İçi Katılım</span>
                <div className="mt-1.5">
                  <span className="text-base font-semibold text-slate-900">
                    {participation.level}
                  </span>
                </div>
                <span className="text-xs text-slate-600 mt-1">
                  {participation.attendance}
                </span>
              </div>
            </div>

            {/* 4-Week Mini Net Sparkline */}
            {student.netHistory.length > 1 && (
              <div className="border border-slate-100 bg-slate-50/50 rounded-lg px-4 py-3">
                <NetSparkline
                  points={student.netHistory}
                  maxNet={exam.maxNet}
                />
              </div>
            )}

            {/* Strong & Focus Subject Highlight Strip */}
            {(exam.strongSubject.trim() || exam.focusSubject.trim()) && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 border border-slate-100 rounded-lg px-4 py-2.5">
                {exam.strongSubject.trim() && (
                  <span>
                    <strong className="font-semibold text-slate-900">
                      Güçlü Alan:
                    </strong>{" "}
                    {exam.strongSubject}
                  </span>
                )}
                {exam.focusSubject.trim() && (
                  <span>
                    <strong className="font-semibold text-slate-900">
                      Odak Alanı:
                    </strong>{" "}
                    {exam.focusSubject}
                  </span>
                )}
              </div>
            )}

            {/* Parent Greeting */}
            <div>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={bulletin.parentGreeting}
                  onChange={(e) =>
                    handleFieldChange("parentGreeting", e.target.value)
                  }
                  className="w-full text-[15px] leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              ) : (
                <p className="text-[15px] leading-relaxed text-slate-800">
                  {bulletin.parentGreeting}
                </p>
              )}
            </div>

            {/* Structured 3-Part Summary */}
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              <div className="py-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Ödev ve Sorumluluk
                </h3>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={bulletin.homeworkSummary}
                    onChange={(e) =>
                      handleFieldChange("homeworkSummary", e.target.value)
                    }
                    className="w-full text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-slate-600">
                    {bulletin.homeworkSummary}
                  </p>
                )}
              </div>

              <div className="py-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Deneme Sınavı Değerlendirmesi
                </h3>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={bulletin.examSummary}
                    onChange={(e) =>
                      handleFieldChange("examSummary", e.target.value)
                    }
                    className="w-full text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-slate-600">
                    {bulletin.examSummary}
                  </p>
                )}
              </div>

              <div className="py-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Ders İçi Katılım ve Tutum
                </h3>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={bulletin.participationSummary}
                    onChange={(e) =>
                      handleFieldChange("participationSummary", e.target.value)
                    }
                    className="w-full text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-slate-600">
                    {bulletin.participationSummary}
                  </p>
                )}
              </div>
            </div>

            {/* Home Action Tip */}
            <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-teal-900 mb-1.5">
                Evde Bu Hafta Önerilen Destek Adımı
              </h3>
              {isEditing ? (
                <textarea
                  rows={2}
                  value={bulletin.homeActionTip}
                  onChange={(e) =>
                    handleFieldChange("homeActionTip", e.target.value)
                  }
                  className="w-full text-sm leading-relaxed text-teal-950 bg-white border border-teal-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              ) : (
                <p className="text-sm leading-relaxed text-teal-950/90">
                  {bulletin.homeActionTip}
                </p>
              )}
            </div>

            {/* Card Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>
                Hazırlayan: {student.teacherName} · {student.subjectOrBranch}
              </span>
              <span className="font-mono tabular-nums">
                {new Date().toLocaleDateString("tr-TR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </footer>
          </div>
        </article>
      )}

      {/* Expandable WhatsApp Ready Text Panel */}
      {bulletin && (
        <div className="no-print bg-white border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowWhatsAppBox((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <MessageSquare className="w-4 h-4 text-teal-700" />
              <span>WhatsApp Gönderim Metni (Kısa Özet)</span>
            </div>
            <span className="text-xs text-slate-500">
              {showWhatsAppBox ? "Gizle" : "Göster & Düzenle"}
            </span>
          </button>

          {showWhatsAppBox && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex flex-col gap-3">
              <textarea
                rows={7}
                value={bulletin.whatsappMessage}
                onChange={(e) =>
                  handleFieldChange("whatsappMessage", e.target.value)
                }
                className="w-full text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {bulletin.whatsappMessage.length} karakter
                </span>
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-teal-700 text-white rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedWhatsApp ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Metin Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>WhatsApp Metnini Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
