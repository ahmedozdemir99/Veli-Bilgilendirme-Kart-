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

export async function downloadBulletinCardPng(
  student: StudentRecord,
  bulletin: GeneratedBulletin
): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness check fails
    }
  }

  const width = 960;
  const paddingX = 64;
  const contentWidth = width - paddingX * 2;
  const scale = 2;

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
  const tipLines = wrapTextLines(
    mCtx,
    ctxTextSafe(bulletin.homeActionTip),
    contentWidth - 48
  );

  const hasSparkline = student.netHistory.length > 1;
  const hasSubjectFocus =
    Boolean(student.observation.exam.strongSubject.trim()) ||
    Boolean(student.observation.exam.focusSubject.trim());

  let totalHeight = 60; // top margin
  totalHeight += 28; // top metadata
  totalHeight += 38; // student name
  totalHeight += headlineLines.length * 36 + 18;
  totalHeight += 96; // 3-col metric strip
  if (hasSparkline) totalHeight += 96;
  if (hasSubjectFocus) totalHeight += 58;
  totalHeight += 24;
  totalHeight += greetingLines.length * 26 + 24;

  sectionLineCounts.forEach((count) => {
    totalHeight += 28 + count * 24 + 20;
  });

  totalHeight += 38 + tipLines.length * 24 + 38; // home tip box
  totalHeight += 60; // footer signature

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

  let y = 54;

  // Top metadata line
  ctx.font = "500 13px 'DM Sans', sans-serif";
  ctx.fillStyle = "#64748B";
  const metaText = `${student.grade}  ·  ${student.observation.weekLabel}  ·  GelişimBülteni`;
  ctx.fillText(metaText, paddingX, y);
  y += 34;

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
  y += 12;

  // 3-Column Metric Strip
  const boxH = 90;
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
    ctx.fillText(m.title, mx + 18, y + 25);

    ctx.font = "600 20px 'IBM Plex Mono', monospace";
    ctx.fillStyle = "#0F172A";
    ctx.fillText(m.value, mx + 18, y + 54);

    ctx.font = "500 12px 'DM Sans', sans-serif";
    ctx.fillStyle = "#0F766E";
    ctx.fillText(m.sub, mx + 18, y + 75);
  });

  y += boxH + 16;

  // Optional 4-Week Net Sparkline inside PNG
  if (hasSparkline) {
    const sparkH = 78;
    ctx.fillStyle = "#F8FAFC";
    drawRoundedRect(ctx, paddingX, y, contentWidth, sparkH, 10);
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.stroke();

    ctx.font = "500 12px 'DM Sans', sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.fillText(
      `Son ${student.netHistory.length} Deneme Net Seyri`,
      paddingX + 18,
      y + 22
    );

    const pts = student.netHistory;
    const vals = pts.map((p) => p.net);
    const minV = Math.max(0, Math.min(...vals) - 4);
    const maxV = Math.min(exam.maxNet, Math.max(...vals) + 4);
    const rng = Math.max(1, maxV - minV);

    const chartLeft = paddingX + 28;
    const chartRight = width - paddingX - 28;
    const chartTop = y + 32;
    const chartBottom = y + 58;

    const coords = pts.map((p, idx) => ({
      x:
        pts.length === 1
          ? (chartLeft + chartRight) / 2
          : chartLeft + (idx / (pts.length - 1)) * (chartRight - chartLeft),
      y: chartBottom - ((p.net - minV) / rng) * (chartBottom - chartTop),
      label: `${p.week}: ${p.net}`,
    }));

    ctx.beginPath();
    coords.forEach((c, i) => {
      if (i === 0) ctx.moveTo(c.x, c.y);
      else ctx.lineTo(c.x, c.y);
    });
    ctx.strokeStyle = "#0F766E";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    coords.forEach((c, i) => {
      const isLast = i === coords.length - 1;
      ctx.beginPath();
      ctx.arc(c.x, c.y, isLast ? 4 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? "#0F766E" : "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#0F766E";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.fillStyle = "#64748B";
      const lw = ctx.measureText(c.label).width;
      const clampedX = Math.min(
        Math.max(c.x - lw / 2, paddingX + 14),
        width - paddingX - 14 - lw
      );
      ctx.fillText(c.label, clampedX, y + 71);
    });

    y += sparkH + 14;
  }

  // Optional Strong & Focus Subject Line
  if (hasSubjectFocus) {
    const subjH = 44;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, paddingX, y, contentWidth, subjH, 8);
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.stroke();

    ctx.font = "500 13px 'DM Sans', sans-serif";
    ctx.fillStyle = "#334155";
    const strongPart = exam.strongSubject.trim()
      ? `Güçlü Alan: ${exam.strongSubject.trim()}`
      : "";
    const focusPart = exam.focusSubject.trim()
      ? `Odak Alanı: ${exam.focusSubject.trim()}`
      : "";
    const combined = [strongPart, focusPart].filter(Boolean).join("   ·   ");
    ctx.fillText(combined, paddingX + 18, y + 27);

    y += subjH + 16;
  } else {
    y += 12;
  }

  // Parent Greeting
  ctx.font = "400 17px 'DM Sans', sans-serif";
  ctx.fillStyle = "#1E293B";
  for (const line of greetingLines) {
    ctx.fillText(line, paddingX, y);
    y += 26;
  }
  y += 14;

  // Hairline divider
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(paddingX, y);
  ctx.lineTo(width - paddingX, y);
  ctx.stroke();
  y += 26;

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
      y += 16;
    } else {
      y += 20;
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

  y += tipBoxH + 30;

  // Footer
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(paddingX, y - 14);
  ctx.lineTo(width - paddingX, y - 14);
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

  const safeName = student.studentName
    .toLowerCase()
    .replace(/[^a-z0-9ğüşıöç]+/gi, "-");

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `veli-bulteni-${safeName}.png`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

function ctxTextSafe(text: string): string {
  return (text || "").trim() || "-";
}
