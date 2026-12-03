import type { GeneratedBulletin, StudentRecord } from '../types';

export function validateBulletinInput({ studentName, observation }: StudentRecord) {
  const { homework, exam } = observation;
  if (!studentName.trim()) throw new Error('Öğrenci adını yazın.');
  if (!Number.isInteger(homework.completed) || !Number.isInteger(homework.total) ||
      homework.completed < 0 || homework.completed > homework.total) {
    throw new Error('Tamamlanan ödev sayısı, verilen ödev sayısını geçemez.');
  }
  if (!Number.isFinite(exam.maxNet) || exam.maxNet <= 0 ||
      !Number.isFinite(exam.currentNet) || exam.currentNet < 0 || exam.currentNet > exam.maxNet ||
      (exam.previousNet !== null && (!Number.isFinite(exam.previousNet) || exam.previousNet < 0))) {
    throw new Error('Deneme netini ve azami neti kontrol edin.');
  }
}

export function createLocalBulletin(student: StudentRecord): GeneratedBulletin {
  const { homework, exam, participation, tone } = student.observation;
  const week = student.observation.weekLabel.trim() || 'Bu hafta';
  const studentName = student.studentName.trim();
  const guardian = student.parentName.trim();
  const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
  const note = student.observation.teacherRawNote.trim();
  const focus = exam.focusSubject.trim();
  const strength = exam.strongSubject.trim();
  const examName = exam.examName.trim();
  const diff = exam.previousNet === null ? null : Math.round((exam.currentNet - exam.previousNet) * 100) / 100;

  const headlines = {
    'Samimi ve Destekleyici': 'Haftanın gelişim özeti',
    'Resmi ve Yapılandırılmış': 'Haftalık öğrenci değerlendirmesi',
    'Motive Edici': 'Gelişim için bir adım daha',
  };
  const headline = headlines[tone];
  const parentGreeting = [
    guardian ? `Sayın ${guardian},` : 'Değerli Velimiz,',
    `${studentName} için ${week} kapsamında kaydedilen gözlemleri paylaşıyorum.`,
    note,
  ].filter(Boolean).join(' ');

  const homeworkSummary = [
    homework.total === 0
      ? 'Bu hafta için verilen ödev kaydı bulunmuyor.'
      : `Verilen ${homework.total} ödevin ${homework.completed} tanesi tamamlandı (%${Math.round(homework.completed / homework.total * 100)}).`,
    homework.note.trim(),
  ].filter(Boolean).join(' ');

  const hasExam = Boolean(examName || exam.currentNet || exam.previousNet !== null);
  const examSummary = [
    hasExam
      ? `${examName || 'Deneme sınavı'} sonucu ${number.format(exam.currentNet)} / ${number.format(exam.maxNet)} net.`
      : 'Bu hafta için deneme sonucu girilmedi.',
    hasExam && diff !== null && (diff === 0
      ? 'Net önceki kayıtla aynı.'
      : `Önceki kayda göre ${number.format(Math.abs(diff))} net ${diff > 0 ? 'artış' : 'azalış'} var.`),
    strength && `Güçlü alan: ${strength}.`,
    focus && `Çalışma odağı: ${focus}.`,
  ].filter(Boolean).join(' ');

  const participationSummary = [
    participation.level !== 'Belirtilmedi' && `Ders içi katılım düzeyi: ${participation.level}.`,
    participation.attendance.trim(),
    participation.note.trim(),
  ].filter(Boolean).join(' ') || 'Bu hafta için katılım gözlemi girilmedi.';

  const homeActionTip = focus
    ? `Bu hafta birlikte 10 dakika ayırıp ${focus} konusundan bir soruyu çözün. Öğrenciden çözüm yolunu kendi cümleleriyle anlatmasını isteyin.`
    : 'Bu hafta 10 dakika ayırıp öğrenciden derste öğrendiği bir konuyu örnek vererek anlatmasını isteyin.';
  const signature = [student.teacherName.trim(), student.subjectOrBranch.trim()].filter(Boolean).join(' · ');

  return {
    headline,
    parentGreeting,
    homeworkSummary,
    examSummary,
    participationSummary,
    homeActionTip,
    whatsappMessage: [
      parentGreeting,
      `Ödev: ${homeworkSummary}`,
      `Deneme: ${examSummary}`,
      `Katılım: ${participationSummary}`,
      homeActionTip,
      signature,
    ].filter(Boolean).join('\n\n'),
  };
}
