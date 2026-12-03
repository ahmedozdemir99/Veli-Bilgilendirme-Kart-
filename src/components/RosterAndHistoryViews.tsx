import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { ArchivedBulletin, StudentRecord } from "../types";
import { downloadBulletinCardPng } from "../utils/cardExporter";

interface RosterTableViewProps {
  students: StudentRecord[];
  batchProgress: { current: number; total: number } | null;
  onBatchGeneratePending: () => void;
  onSelectStudentForStudio: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onOpenAddModal: () => void;
}

export function RosterTableView({
  students,
  batchProgress,
  onBatchGeneratePending,
  onSelectStudentForStudio,
  onDeleteStudent,
  onOpenAddModal,
}: RosterTableViewProps) {
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "ready" | "pending">(
    "all"
  );

  const pendingCount = students.filter((s) => !s.lastBulletin).length;
  const readyCount = students.length - pendingCount;
  const avgHomeworkPct =
    students.length > 0
      ? Math.round(
          students.reduce((acc, s) => {
            const { completed, total } = s.observation.homework;
            return acc + (total > 0 ? (completed / total) * 100 : 0);
          }, 0) / students.length
        )
      : 0;
  const avgNet =
    students.length > 0
      ? (
          students.reduce((acc, s) => acc + s.observation.exam.currentNet, 0) /
          students.length
        ).toFixed(2)
      : "0.00";

  const filtered = students.filter((s) => {
    const matchesQuery =
      s.studentName.toLowerCase().includes(query.toLowerCase()) ||
      s.grade.toLowerCase().includes(query.toLowerCase()) ||
      s.parentName.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (filterStatus === "ready") return Boolean(s.lastBulletin);
    if (filterStatus === "pending") return !s.lastBulletin;
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* 4-Column Class Summary Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Toplam Öğrenci</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {students.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Aktif sınıf takibi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Ortalama Ödev Teslimi</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            %{avgHomeworkPct}
          </p>
          <p className="text-xs text-slate-500 mt-1">Haftalık sınıf geneli</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Ortalama Deneme Neti</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {avgNet}
          </p>
          <p className="text-xs text-slate-500 mt-1">Son deneme ortalaması</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <p className="text-xs text-slate-500">Hazır Veli Kartları</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {readyCount} / {students.length}
            </p>
          </div>
          {pendingCount > 0 ? (
            <button
              type="button"
              onClick={onBatchGeneratePending}
              disabled={Boolean(batchProgress)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${batchProgress ? "animate-spin" : ""}`}
              />
              <span>
                {batchProgress
                  ? `Hazırlanıyor (${batchProgress.current}/${batchProgress.total})`
                  : `Bekleyen ${pendingCount} Kartı Oluştur`}
              </span>
            </button>
          ) : (
            <p className="text-xs font-medium text-emerald-700 mt-1">
              Tüm bültenler hazır
            </p>
          )}
        </div>
      </div>

      {/* Student Roster Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Sınıf Listesi</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Toplam {students.length} öğrenci · Bülten hazırlamak için satırdan
              seçin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Öğrenci, veli veya sınıf ara..."
                className="pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 w-56"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: "all", label: "Tümü" },
                  { id: "ready", label: "Kartı Hazır" },
                  { id: "pending", label: "Bekleyen" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterStatus === tab.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-slate-600">
              Arama veya filtre kriterine uyan öğrenci bulunamadı.
            </p>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-4 py-2 text-xs font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 cursor-pointer"
            >
              Yeni Öğrenci Ekle
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Öğrenci</th>
                  <th className="py-3 px-4">Sınıf</th>
                  <th className="py-3 px-4 text-right">Ödev</th>
                  <th className="py-3 px-4 text-right">Deneme Neti</th>
                  <th className="py-3 px-4">Katılım</th>
                  <th className="py-3 px-4">Bülten Durumu</th>
                  <th className="py-3 px-5 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((s) => {
                  const { homework, exam, participation } = s.observation;
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-slate-900">
                          {s.studentName}
                        </div>
                        <div className="text-xs text-slate-500">
                          Veli: {s.parentName || "Belirtilmedi"}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{s.grade}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {homework.completed}/{homework.total}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {exam.currentNet} / {exam.maxNet}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {participation.level}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {s.lastBulletin ? (
                          <span className="font-medium text-emerald-700">
                            Kart Hazır
                          </span>
                        ) : (
                          <span className="text-slate-500">Bekliyor</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectStudentForStudio(s.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Bülten Hazırla</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          {students.length > 1 && (
                            <button
                              type="button"
                              aria-label={`${s.studentName} kaydını sil`}
                              onClick={() => onDeleteStudent(s.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

interface HistoryArchiveViewProps {
  archives: ArchivedBulletin[];
  onDeleteArchive: (id: string) => void;
  onRestoreToStudio: (archive: ArchivedBulletin) => void;
}

export function HistoryArchiveView({
  archives,
  onDeleteArchive,
  onRestoreToStudio,
}: HistoryArchiveViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArchives = archives.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.studentName.toLowerCase().includes(q) ||
      item.observation.weekLabel.toLowerCase().includes(q) ||
      item.bulletin.headline.toLowerCase().includes(q)
    );
  });

  const handleCopy = async (item: ArchivedBulletin) => {
    try {
      await navigator.clipboard.writeText(item.bulletin.whatsappMessage);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Geçmiş Bültenler</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Arşivlediğiniz haftalık veli bilgilendirme kartları burada saklanır.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {archives.length > 0 && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Öğrenci veya hafta ara..."
                className="pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 w-52"
              />
            </div>
          )}
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {filteredArchives.length} kayıt
          </span>
        </div>
      </div>

      {archives.length === 0 ? (
        <div className="p-12 text-center text-sm text-slate-600">
          Henüz arşivlenmiş bir veli bülteni yok. Bülten Stüdyosu'nda kart
          oluşturduktan sonra "Arşivle" veya "Yeni Haftaya Geç" butonuna
          tıklayabilirsiniz.
        </div>
      ) : filteredArchives.length === 0 ? (
        <div className="p-12 text-center text-sm text-slate-600">
          Arama kriterine uyan arşiv kaydı bulunamadı.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filteredArchives.map((item) => {
            const tempStudent: StudentRecord = {
              id: item.studentId,
              studentName: item.studentName,
              parentName: item.parentName,
              grade: item.grade,
              teacherName: item.teacherName,
              subjectOrBranch: item.subjectOrBranch,
              netHistory: [],
              observation: item.observation,
              lastBulletin: item.bulletin,
              lastGeneratedAt: item.createdAt,
            };

            return (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-800">
                      {item.studentName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.grade}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.observation.weekLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {item.observation.exam.currentNet} Net
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.bulletin.headline}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {item.bulletin.parentGreeting}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadBulletinCardPng(tempStudent, item.bulletin)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRestoreToStudio(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-teal-50 text-teal-800 hover:bg-teal-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Stüdyoda Aç</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Arşiv kaydını sil"
                    onClick={() => onDeleteArchive(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: {
    studentName: string;
    parentName: string;
    grade: string;
    teacherName: string;
    subjectOrBranch: string;
  }) => void;
}

export function AddStudentModal({
  isOpen,
  onClose,
  onAdd,
}: AddStudentModalProps) {
  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [grade, setGrade] = useState("8-A · LGS Hazırlık");
  const [teacherName, setTeacherName] = useState("Elif Demir");
  const [subjectOrBranch, setSubjectOrBranch] = useState("Sınıf Rehberliği");

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    onAdd({
      studentName: studentName.trim(),
      parentName: parentName.trim(),
      grade: grade.trim() || "8-A",
      teacherName: teacherName.trim() || "Sınıf Öğretmeni",
      subjectOrBranch: subjectOrBranch.trim() || "Genel Takip",
    });
    setStudentName("");
    setParentName("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 flex flex-col gap-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2
            id="add-student-title"
            className="text-base font-bold text-slate-900"
          >
            Yeni Öğrenci Ekle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Öğrenci Adı Soyadı *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Örn. Emre Kaya"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Veli Adı Soyadı
            </label>
            <input
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              placeholder="Örn. Fatma Kaya"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Sınıf / Grup
            </label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Öğretmen Adı
              </label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Branş / Görev
              </label>
              <input
                type="text"
                value={subjectOrBranch}
                onChange={(e) => setSubjectOrBranch(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-teal-700 text-white rounded-lg hover:bg-teal-800 cursor-pointer"
            >
              Öğrenciyi Ekle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
