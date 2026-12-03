import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { INITIAL_STUDENTS } from "./data/initialStudents";
import type {
  ArchivedBulletin,
  GeneratedBulletin,
  StudentRecord,
  WeeklyObservation,
} from "./types";
import { ObservationComposer } from "./components/ObservationComposer";
import { InstallButton } from "./components/InstallButton";
import { createLocalBulletin, validateBulletinInput } from "./utils/localBulletin";
import { BulletinCardPreview } from "./components/BulletinCardPreview";
import {
  AddStudentModal,
  HistoryArchiveView,
  RosterTableView,
} from "./components/RosterAndHistoryViews";

const DEVICE_GENERATION = import.meta.env.MODE === "cloudflare";

type ActiveTab = "studio" | "roster" | "history";

const STORAGE_STUDENTS_KEY = "gelisim_bulteni_students_v1";
const STORAGE_ARCHIVES_KEY = "gelisim_bulteni_archives_v1";

function incrementWeekLabel(label: string): string {
  const match = label.match(/(\d+)\.\s*Hafta/i);
  if (match) {
    const nextNum = Number(match[1]) + 1;
    return `${nextNum}. Hafta`;
  }
  return `${label} (Sonraki Hafta)`;
}

function getShortWeekTag(label: string): string {
  const match = label.match(/(\d+)\.\s*Hafta/i);
  if (match) {
    return `${match[1]}. Hf`;
  }
  return "Yeni Hf";
}

export default function App() {
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STUDENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to initial students
    }
    return DEVICE_GENERATION ? [] : INITIAL_STUDENTS;
  });

  const [archives, setArchives] = useState<ArchivedBulletin[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ARCHIVES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty archive
    }
    return [];
  });

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("studio");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const [archiveSavedFeedback, setArchiveSavedFeedback] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify(students));
      localStorage.setItem(STORAGE_ARCHIVES_KEY, JSON.stringify(archives));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [students, archives]);

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) ?? students[0];

  const updateActiveStudent = (
    updater: (current: StudentRecord) => StudentRecord
  ) => {
    if (!activeStudent) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === activeStudent.id ? updater(s) : s))
    );
  };

  const handleUpdateStudentMeta = (
    patch: Partial<
      Pick<
        StudentRecord,
        "studentName" | "parentName" | "grade" | "teacherName" | "subjectOrBranch"
      >
    >
  ) => {
    updateActiveStudent((current) => ({ ...current, ...patch }));
  };

  const handleUpdateObservation = (nextObs: WeeklyObservation) => {
    updateActiveStudent((current) => {
      const updatedHistory =
        current.netHistory.length > 0
          ? current.netHistory.map((pt, idx) =>
              idx === current.netHistory.length - 1
                ? { ...pt, net: nextObs.exam.currentNet }
                : pt
            )
          : [{ week: "Güncel", net: nextObs.exam.currentNet }];

      return {
        ...current,
        netHistory: updatedHistory,
        observation: nextObs,
      };
    });
  };

  const requestBulletinForStudent = async (
    target: StudentRecord
  ): Promise<GeneratedBulletin> => {
    validateBulletinInput(target);
    if (DEVICE_GENERATION) return createLocalBulletin(target);
    const res = await fetch("/api/bulletin/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: target.studentName,
        parentName: target.parentName,
        grade: target.grade,
        weekLabel: target.observation.weekLabel,
        teacherName: target.teacherName,
        subjectOrBranch: target.subjectOrBranch,
        homework: target.observation.homework,
        exam: target.observation.exam,
        participation: target.observation.participation,
        tone: target.observation.tone,
        teacherRawNote: target.observation.teacherRawNote,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        data?.error || "Bülten oluşturulurken beklenmeyen bir hata oluştu."
      );
    }
    return data.bulletin as GeneratedBulletin;
  };

  const handleGenerateBulletin = async () => {
    if (!activeStudent || isGenerating || batchProgress) return;
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const generated = await requestBulletinForStudent(activeStudent);
      const generatedAt = new Date().toISOString();

      updateActiveStudent((current) => ({
        ...current,
        lastBulletin: generated,
        lastGeneratedAt: generatedAt,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Sunucuya bağlanırken bir hata oluştu.";
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBatchGeneratePending = async () => {
    if (isGenerating || batchProgress) return;
    const pendingStudents = students.filter((s) => !s.lastBulletin);
    if (pendingStudents.length === 0) return;

    setErrorMessage(null);
    setBatchProgress({ current: 0, total: pendingStudents.length });

    for (let i = 0; i < pendingStudents.length; i++) {
      const stu = pendingStudents[i];
      setBatchProgress({ current: i + 1, total: pendingStudents.length });
      try {
        const generated = await requestBulletinForStudent(stu);
        const generatedAt = new Date().toISOString();
        setStudents((prev) =>
          prev.map((item) =>
            item.id === stu.id
              ? { ...item, lastBulletin: generated, lastGeneratedAt: generatedAt }
              : item
          )
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Toplu oluşturma sırasında hata oluştu.";
        setErrorMessage(`${stu.studentName}: ${message}`);
        break;
      }
    }

    setBatchProgress(null);
  };

  const handleUpdateBulletin = (updated: GeneratedBulletin) => {
    updateActiveStudent((current) => ({
      ...current,
      lastBulletin: updated,
    }));
  };

  const handleSaveArchive = () => {
    if (!activeStudent || !activeStudent.lastBulletin) return;
    const entry: ArchivedBulletin = {
      id: `arc-${Date.now()}`,
      studentId: activeStudent.id,
      studentName: activeStudent.studentName,
      parentName: activeStudent.parentName,
      grade: activeStudent.grade,
      teacherName: activeStudent.teacherName,
      subjectOrBranch: activeStudent.subjectOrBranch,
      createdAt: new Date().toISOString(),
      observation: activeStudent.observation,
      bulletin: activeStudent.lastBulletin,
    };
    setArchives((prev) => [
      entry,
      ...prev.filter((item) => item.studentId !== entry.studentId || item.observation.weekLabel !== entry.observation.weekLabel),
    ]);
    setArchiveSavedFeedback(true);
    setTimeout(() => setArchiveSavedFeedback(false), 2200);
  };

  const handleAdvanceWeek = () => {
    if (!activeStudent) return;

    if (activeStudent.lastBulletin) {
      const archived: ArchivedBulletin = {
        id: `arc-${Date.now()}`,
        studentId: activeStudent.id,
        studentName: activeStudent.studentName,
        parentName: activeStudent.parentName,
        grade: activeStudent.grade,
        teacherName: activeStudent.teacherName,
        subjectOrBranch: activeStudent.subjectOrBranch,
        createdAt: new Date().toISOString(),
        observation: activeStudent.observation,
        bulletin: activeStudent.lastBulletin,
      };
      setArchives((prev) => [
        archived,
        ...prev.filter((item) => item.studentId !== archived.studentId || item.observation.weekLabel !== archived.observation.weekLabel),
      ]);
    }

    const nextWeekLabel = incrementWeekLabel(activeStudent.observation.weekLabel);
    const nextShortTag = getShortWeekTag(nextWeekLabel);

    updateActiveStudent((current) => {
      const prevNet = current.observation.exam.currentNet;
      const trimmedHistory = [
        ...current.netHistory.slice(-3),
        { week: nextShortTag, net: prevNet },
      ];

      return {
        ...current,
        netHistory: trimmedHistory,
        lastBulletin: null,
        lastGeneratedAt: null,
        observation: {
          ...current.observation,
          weekLabel: nextWeekLabel,
          homework: {
            ...current.observation.homework,
            note: "",
          },
          exam: {
            ...current.observation.exam,
            previousNet: prevNet,
          },
          teacherRawNote: "",
        },
      };
    });
    setErrorMessage(null);
  };

  const handleAddStudent = (data: {
    studentName: string;
    parentName: string;
    grade: string;
    teacherName: string;
    subjectOrBranch: string;
  }) => {
    const newId = `stu-${globalThis.crypto.randomUUID()}`;
    const newRecord: StudentRecord = {
      id: newId,
      studentName: data.studentName,
      parentName: data.parentName,
      grade: data.grade,
      teacherName: data.teacherName,
      subjectOrBranch: data.subjectOrBranch,
      netHistory: [],
      observation: {
        weekLabel: "1. Hafta",
        homework: {
          completed: 0,
          total: 0,
          note: "",
        },
        exam: {
          examName: "",
          currentNet: 0,
          maxNet: 60,
          previousNet: null,
          strongSubject: "",
          focusSubject: "",
        },
        participation: {
          level: "Belirtilmedi",
          attendance: "",
          note: "",
        },
        tone: "Samimi ve Destekleyici",
        teacherRawNote: "",
      },
      lastBulletin: null,
      lastGeneratedAt: null,
    };

    setStudents((prev) => [newRecord, ...prev]);
    setSelectedStudentId(newId);
    setActiveTab("studio");
    setErrorMessage(null);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
    setSelectedStudentId((current) => current === id ? "" : current);
  };

  const handleRestoreFromArchive = (arc: ArchivedBulletin) => {
    const existing = students.find((s) => s.id === arc.studentId);
    if (existing) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === arc.studentId
            ? {
                ...s,
                observation: arc.observation,
                lastBulletin: arc.bulletin,
                lastGeneratedAt: arc.createdAt,
              }
            : s
        )
      );
      setSelectedStudentId(arc.studentId);
    } else {
      const restoredId = `stu-${Date.now()}`;
      setStudents((prev) => [
        {
          id: restoredId,
          studentName: arc.studentName,
          parentName: arc.parentName,
          grade: arc.grade,
          teacherName: arc.teacherName,
          subjectOrBranch: arc.subjectOrBranch,
          netHistory: [
            { week: "Güncel", net: arc.observation.exam.currentNet },
          ],
          observation: arc.observation,
          lastBulletin: arc.bulletin,
          lastGeneratedAt: arc.createdAt,
        },
        ...prev,
      ]);
      setSelectedStudentId(restoredId);
    }
    setActiveTab("studio");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="no-print bg-white border-b border-slate-200 grid grid-cols-[1fr_auto] items-center gap-x-2 px-4 sm:flex sm:min-h-16 sm:justify-between sm:gap-4 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("studio");
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 py-3"
        >
          GelişimBülteni
        </a>

        {/* Zone 2: Concise Single-Line Nav Links */}
        <nav
          aria-label="Ana menü"
          className="order-last col-span-2 flex items-center gap-4 overflow-x-auto text-sm font-medium sm:order-none sm:gap-6"
        >
          {(
            [
              { id: "studio", label: "Bülten Stüdyosu" },
              { id: "roster", label: "Sınıf Listesi" },
              { id: "history", label: "Geçmiş Bültenler" },
            ] as const
          ).map((nav) => {
            const isActive = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                aria-current={isActive ? "page" : undefined}
                className={`py-2 sm:py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "border-teal-700 text-slate-900 font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {nav.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex shrink-0 items-center gap-2">
          <InstallButton />
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Yeni Öğrenci</span>
          </button>
        </div>
      </header>

      {DEVICE_GENERATION && (
        <p className="no-print border-b border-slate-200 bg-white px-4 py-2 text-xs text-slate-600 sm:px-8">
          Kartlar bu cihazda hazırlanır. Sınıf listesi ve arşiv bu tarayıcıda saklanır.
        </p>
      )}
      {storageWarning && (
        <p role="alert" className="no-print bg-amber-50 px-4 py-2 text-sm text-amber-900 sm:px-8">
          Tarayıcı kayıtları saklayamadı. Sayfayı kapatırsanız son değişiklikler kaybolabilir.
        </p>
      )}

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
        {activeTab === "studio" && !activeStudent && (
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
            İlk veli kartını hazırlamak için <strong>Yeni Öğrenci</strong> düğmesini kullanın.
          </p>
        )}
        {activeTab === "studio" && activeStudent && (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Student Roster Rail */}
            <aside
              aria-label="Öğrenci seçici"
              className="no-print w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Öğrenciler
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {students.length} kişi
                </span>
              </div>

              <div className="flex lg:flex-col overflow-x-auto lg:overflow-x-visible divide-x lg:divide-x-0 lg:divide-y divide-slate-100">
                {students.map((stu) => {
                  const isSelected = stu.id === activeStudent.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(stu.id);
                        setErrorMessage(null);
                      }}
                      className={`min-w-[180px] lg:min-w-0 w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-teal-50/70"
                          : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium truncate ${
                            isSelected ? "text-teal-900" : "text-slate-900"
                          }`}
                        >
                          {stu.studentName}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                          {stu.observation.exam.currentNet}N
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 truncate">
                        <span>{stu.grade.split("·")[0].trim()}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            stu.lastBulletin ? "text-emerald-700" : "text-slate-500"
                          }
                        >
                          {stu.lastBulletin ? "Kart Hazır" : "Taslak"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Two-Column Studio Split: Composer + Parent Bulletin Card */}
            <div className="flex-1 w-full grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-5">
                <ObservationComposer
                  student={activeStudent}
                  isGenerating={isGenerating}
                  onUpdateStudentMeta={handleUpdateStudentMeta}
                  onUpdateObservation={handleUpdateObservation}
                  onGenerate={handleGenerateBulletin}
                  onAdvanceWeek={handleAdvanceWeek}
                />
              </div>

              <div className="xl:col-span-7">
                <BulletinCardPreview
                  student={activeStudent}
                  bulletin={activeStudent.lastBulletin}
                  isGenerating={isGenerating}
                  errorMessage={errorMessage}
                  onGenerate={handleGenerateBulletin}
                  onUpdateBulletin={handleUpdateBulletin}
                  onSaveArchive={handleSaveArchive}
                  archiveSavedFeedback={archiveSavedFeedback}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "roster" && (
          <div className="flex flex-col gap-4">
            {errorMessage && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between gap-3 text-sm text-rose-900"
              >
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-xs font-medium text-rose-800 hover:underline shrink-0 cursor-pointer"
                >
                  Kapat
                </button>
              </div>
            )}
            <RosterTableView
              students={students}
              batchProgress={batchProgress}
              onBatchGeneratePending={handleBatchGeneratePending}
              onSelectStudentForStudio={(id) => {
                setSelectedStudentId(id);
                setActiveTab("studio");
                setErrorMessage(null);
              }}
              onDeleteStudent={handleDeleteStudent}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          </div>
        )}

        {activeTab === "history" && (
          <HistoryArchiveView
            archives={archives}
            onDeleteArchive={(id) =>
              setArchives((prev) => prev.filter((a) => a.id !== id))
            }
            onRestoreToStudio={handleRestoreFromArchive}
          />
        )}
      </main>

      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddStudent}
      />
    </div>
  );
}
