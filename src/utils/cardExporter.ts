import type { GeneratedBulletin, StudentRecord } from "../types";

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function downloadBulletinCardPng(
  student: StudentRecord,
  bulletin: GeneratedBulletin
) {
  const width = 960;
  const paddingX = 64;
  const contentWidth = width - paddingX * 2;
  const scale = 2;

  // Measure pass using offscreen canvas
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) return;

  mCtx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
  const headlineLines = wrapTextLines(mCtx, bulletin.headline, contentWidth);

  mCtx.font = "400 17px 'DM Sans', sans-serif";
  const greetingLines = wrapTextLines(mCtx, bulletin.parentGreeting, contentWidth);

  const sections = [
    { label: "Ödev ve Sorumluluk", body: bulletin.homeworkSummary },
    { label: "Deneme Sınavı Değerlendirmesi", body: bulletin.examSummary },
    { label: "Ders İçi Katılım ve Tutum", body: bulletin.participationSummary },
  ];

  const sectionLineCounts = sections.map((s) => {
    mCtx.font = "400 16px 'DM Sans', sans-serif";
    return wrapTextLines(mCtx, s.body, contentWidth).length;
  });

  mCtx.font = "500 16px 'DM Sans', sans-serif";
  const tipLines = wrapTextLines(mCtx, bulletin.homeActionTip, contentWidth - 48);

  let totalHeight = 64; // top margin
  totalHeight += 28; // top kicker
  totalHeight += 42; // student name
  totalHeight += headlineLines.length * 36 + 24;
  totalHeight += 108; // 3-col metric strip
  totalHeight += 28;
  totalHeight += greetingLines.length * 26 + 28;

  sectionLineCounts.forEach((count) => {
    totalHeight += 28 + count * 24 + 22;
  });

  totalHeight += 36 + tipLines.length * 24 + 44; // home tip box
  totalHeight += 64; // footer signature

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, totalHeight);

  // Subtle top bar accent
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(0, 0, width, 6);

  let y = 56;

  // Top metadata line
  ctx.font = "500 13px 'DM Sans', sans-serif";
  ctx.fillStyle = "#64748B";
  const metaText = `${student.grade}  ·  ${student.observation.weekLabel}  ·  GelişimBülteni`;
  ctx.fillText(metaText, paddingX, y);
  y += 38;

  // Student Name
  ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "#0F766E";
  ctx.fillText(student.studentName, paddingX, y);
  y += 34;

  // Headline
  ctx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "#0F172A";
  for (const line of headlineLines) {
    ctx.fillText(line, paddingX, y);
    y += 36;
  }
  y += 14;

  // 3-Column Metric Strip
  const boxH = 92;
  const colGap = 16;
  const colW = (contentWidth - colGap * 2) / 3;

  const { homework, exam, participation } = student.observation;
  const hwPct =
    homework.total > 0
      ? Math.round((homework.completed / homework.total) * 100)
      : 0;
  const diff =
    exam.previousNet !== null
      ? Number((exam.currentNet - exam.previousNet).toFixed(2))
      : null;
  const diffStr =
    diff === null
      ? "İlk veri"
      : diff > 0
      ? `+${diff} net artış`
      : diff < 0
      ? `${diff} net değişim`
      : "Aynı düzeyde";

  const metrics = [
    {
      title: "Ödev Tamamlama",
      value: `${homework.completed} / ${homework.total}`,
      sub: `%${hwPct} tamamlama`,
    },
    {
      title: "Deneme Neti",
      value: `${exam.currentNet} / ${exam.maxNet}`,
      sub: diffStr,
    },
    {
      title: "Ders İçi Katılım",
      value: participation.level,
      sub: participation.attendance,
    },
  ];

  metrics.forEach((m, idx) => {
    const mx = paddingX + idx * (colW + colGap);
    ctx.fillStyle = "#F8FAFC";
    drawRoundedRect(ctx, mx, y, colW, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = "500 12px 'DM Sans', sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.fillText(m.title, mx + 18, y + 26);

    ctx.font = "600 21px 'IBM Plex Mono', monospace";
    ctx.fillStyle = "#0F172A";
    ctx.fillText(m.value, mx + 18, y + 55);

    ctx.font = "500 12px 'DM Sans', sans-serif";
    ctx.fillStyle = "#0F766E";
    ctx.fillText(m.sub, mx + 18, y + 77);
  });

  y += boxH + 34;

  // Parent Greeting
  ctx.font = "400 17px 'DM Sans', sans-serif";
  ctx.fillStyle = "#1E293B";
  for (const line of greetingLines) {
    ctx.fillText(line, paddingX, y);
    y += 26;
  }
  y += 16;

  // Hairline divider
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(paddingX, y);
  ctx.lineTo(width - paddingX, y);
  ctx.stroke();
  y += 28;

  // Sections
  sections.forEach((sec, idx) => {
    ctx.font = "700 15px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = "#0F172A";
    ctx.fillText(sec.label, paddingX, y);
    y += 24;

    ctx.font = "400 16px 'DM Sans', sans-serif";
    ctx.fillStyle = "#334155";
    const lines = wrapTextLines(ctx, sec.body, contentWidth);
    for (const line of lines) {
      ctx.fillText(line, paddingX, y);
      y += 24;
    }
    if (idx < sections.length - 1) {
      y += 18;
    } else {
      y += 22;
    }
  });

  // Home Action Tip Box
  const tipBoxH = 38 + tipLines.length * 24 + 18;
  ctx.fillStyle = "#F0FDFA";
  drawRoundedRect(ctx, paddingX, y, contentWidth, tipBoxH, 12);
  ctx.fill();
  ctx.strokeStyle = "#99F6E4";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "#0F766E";
  ctx.fillText("Evde Bu Hafta Önerilen Destek Adımı", paddingX + 24, y + 28);

  ctx.font = "500 16px 'DM Sans', sans-serif";
  ctx.fillStyle = "#134E4A";
  let tipY = y + 54;
  for (const line of tipLines) {
    ctx.fillText(line, paddingX + 24, tipY);
    tipY += 24;
  }

  y += tipBoxH + 34;

  // Footer
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(paddingX, y - 16);
  ctx.lineTo(width - paddingX, y - 16);
  ctx.stroke();

  ctx.font = "500 13px 'DM Sans', sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText(
    `Hazırlayan: ${student.teacherName} (${student.subjectOrBranch})`,
    paddingX,
    y + 10
  );

  const dateText = new Date().toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const dateWidth = ctx.measureText(dateText).width;
  ctx.fillStyle = "#64748B";
  ctx.fillText(dateText, width - paddingX - dateWidth, y + 10);

  const link = document.createElement("a");
  const safeName = student.studentName
    .toLowerCase()
    .replace(/[^a-z0-9ğüşıöç]+/gi, "-");
  link.download = `veli-bulteni-${safeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
