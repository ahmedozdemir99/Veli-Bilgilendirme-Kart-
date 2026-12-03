export type ParticipationLevel =
  | "Belirtilmedi"
  | "Çok Aktif"
  | "Aktif"
  | "Gelişime Açık"
  | "Desteklenmeli";

export type BulletinTone =
  | "Samimi ve Destekleyici"
  | "Resmi ve Yapılandırılmış"
  | "Motive Edici";

export interface WeeklyObservation {
  weekLabel: string;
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
    level: ParticipationLevel;
    attendance: string;
    note: string;
  };
  tone: BulletinTone;
  teacherRawNote: string;
}

export interface GeneratedBulletin {
  headline: string;
  parentGreeting: string;
  homeworkSummary: string;
  examSummary: string;
  participationSummary: string;
  homeActionTip: string;
  whatsappMessage: string;
}

export interface StudentRecord {
  id: string;
  studentName: string;
  parentName: string;
  grade: string;
  teacherName: string;
  subjectOrBranch: string;
  netHistory: { week: string; net: number }[];
  observation: WeeklyObservation;
  lastBulletin: GeneratedBulletin | null;
  lastGeneratedAt: string | null;
}

export interface ArchivedBulletin {
  id: string;
  studentId: string;
  studentName: string;
  parentName: string;
  grade: string;
  teacherName: string;
  subjectOrBranch: string;
  createdAt: string;
  observation: WeeklyObservation;
  bulletin: GeneratedBulletin;
}
