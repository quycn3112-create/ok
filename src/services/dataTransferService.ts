import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import type {
  OptionLabel,
  Question,
  QuestionImportRow,
  ZipPackageContent,
  ZipPackagePreview,
} from '../types/domain';

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportPackageAsZip(pkg: ZipPackageContent): Promise<void> {
  const zip = new JSZip();
  zip.file('content.json', JSON.stringify(pkg, null, 2));
  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        appName: pkg.appName,
        formatVersion: pkg.formatVersion,
        exportedAt: pkg.exportedAt,
        unitTitle: pkg.unitTitle,
        counts: {
          categories: pkg.categories.length,
          lessons: pkg.lessons.length,
          questions: pkg.questions.length,
        },
      },
      null,
      2
    )
  );
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, `chinh-tri-offline-${dateTag}.zip`);
}

export async function inspectZipPackage(file: File): Promise<ZipPackagePreview> {
  const errors: string[] = [];
  try {
    const buffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buffer);
    const contentFile = zip.file('content.json');
    if (!contentFile) {
      return {
        valid: false,
        errors: ['Gói ZIP không chứa tệp content.json hợp lệ.'],
        exportedAt: '',
        unitTitle: '',
        categoryCount: 0,
        lessonCount: 0,
        questionCount: 0,
        payload: null,
      };
    }

    const rawText = await contentFile.async('string');
    const parsed = JSON.parse(rawText) as Partial<ZipPackageContent>;

    if (!Array.isArray(parsed.categories)) errors.push('Thiếu danh sách chủ đề (categories).');
    if (!Array.isArray(parsed.lessons)) errors.push('Thiếu danh sách bài học (lessons).');
    if (!Array.isArray(parsed.questions)) errors.push('Thiếu danh sách câu hỏi (questions).');

    if (errors.length > 0) {
      return {
        valid: false,
        errors,
        exportedAt: String(parsed.exportedAt ?? ''),
        unitTitle: String(parsed.unitTitle ?? ''),
        categoryCount: 0,
        lessonCount: 0,
        questionCount: 0,
        payload: null,
      };
    }

    const categoryIds = new Set(parsed.categories!.map((c) => c.id));
    const lessonIds = new Set(parsed.lessons!.map((l) => l.id));

    for (const l of parsed.lessons!) {
      if (!l.title || !categoryIds.has(l.categoryId)) {
        errors.push(`Bài học "${l.title || l.id}" không khớp chủ đề hợp lệ.`);
        break;
      }
    }

    for (const q of parsed.questions!) {
      if (
        !q.content ||
        !lessonIds.has(q.lessonId) ||
        !categoryIds.has(q.categoryId) ||
        !q.options?.A ||
        !q.options?.B ||
        !q.options?.C ||
        !q.options?.D ||
        !['A', 'B', 'C', 'D'].includes(q.correctOption)
      ) {
        errors.push(`Câu hỏi ID ${q.id} thiếu nội dung, phương án A-D hoặc đáp án đúng.`);
        break;
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      exportedAt: String(parsed.exportedAt ?? ''),
      unitTitle: String(parsed.unitTitle ?? 'Không rõ đơn vị'),
      categoryCount: parsed.categories!.length,
      lessonCount: parsed.lessons!.length,
      questionCount: parsed.questions!.length,
      payload: errors.length === 0 ? (parsed as ZipPackageContent) : null,
    };
  } catch (err) {
    return {
      valid: false,
      errors: [
        err instanceof Error
          ? `Lỗi đọc gói ZIP: ${err.message}`
          : 'Không thể giải nén tệp ZIP được chọn.',
      ],
      exportedAt: '',
      unitTitle: '',
      categoryCount: 0,
      lessonCount: 0,
      questionCount: 0,
      payload: null,
    };
  }
}

export function exportQuestionsToJson(questions: Question[]): void {
  const rows = questions.map((q) => ({
    chu_de: q.categoryName ?? '',
    bai_hoc: q.lessonTitle ?? '',
    cau_hoi: q.content,
    phuong_an_a: q.options.A,
    phuong_an_b: q.options.B,
    phuong_an_c: q.options.C,
    phuong_an_d: q.options.D,
    dap_an_dung: q.correctOption,
    giai_thich: q.explanation,
    muc_do: q.difficulty,
  }));
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `ngan-hang-cau-hoi-${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportQuestionsToExcel(questions: Question[]): void {
  const rows = questions.map((q, idx) => ({
    STT: idx + 1,
    'Chủ đề': q.categoryName ?? '',
    'Bài học': q.lessonTitle ?? '',
    'Nội dung câu hỏi': q.content,
    'Phương án A': q.options.A,
    'Phương án B': q.options.B,
    'Phương án C': q.options.C,
    'Phương án D': q.options.D,
    'Đáp án đúng': q.correctOption,
    'Giải thích': q.explanation,
    'Mức độ': q.difficulty,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'CauHoiChinhTri');
  const out = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, `ngan-hang-cau-hoi-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadExcelTemplate(): void {
  const sampleRows = [
    {
      'Chủ đề': 'Nhận thức về Đảng, Tổ quốc và Quân đội',
      'Bài học': 'Bài 1: Bản chất, truyền thống Quân đội nhân dân Việt Nam',
      'Nội dung câu hỏi': 'Ví dụ: Quân đội nhân dân Việt Nam thành lập ngày nào?',
      'Phương án A': '22/12/1944',
      'Phương án B': '19/8/1945',
      'Phương án C': '02/9/1945',
      'Phương án D': '07/5/1954',
      'Đáp án đúng': 'A',
      'Giải thích': 'Ngày 22/12/1944 thành lập Đội Việt Nam Tuyên truyền Giải phóng quân.',
      'Mức độ': 'Cơ bản',
    },
  ];
  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'MauNhapCauHoi');
  const out = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, 'mau-nhap-cau-hoi-chinh-tri.xlsx');
}

function normalizeCorrectOption(raw: unknown): OptionLabel | null {
  const val = String(raw ?? '').trim().toUpperCase();
  if (val === 'A' || val === 'B' || val === 'C' || val === 'D') return val;
  const match = val.match(/\b([ABCD])\b/);
  return match ? (match[1] as OptionLabel) : null;
}

function normalizeDifficulty(raw: unknown): 'Cơ bản' | 'Trung bình' | 'Nâng cao' {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val.includes('nâng cao') || val.includes('kho')) return 'Nâng cao';
  if (val.includes('trung')) return 'Trung bình';
  return 'Cơ bản';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function downloadWordTemplate(): Promise<void> {
  const lines = [
    'MẪU NHẬP CÂU HỎI TRẮC NGHIỆM TỪ FILE WORD (.DOCX)',
    'Hướng dẫn: Soạn mỗi câu hỏi bắt đầu bằng "Câu 1:", "Câu 2:"... và các phương án A., B., C., D., sau đó ghi "Đáp án: A" (hoặc gạch chân phương án đúng). Có thể giữ hoặc xóa dòng hướng dẫn này.',
    '',
    'Câu 1: Nguyên tắc cơ bản, bất di bất dịch trong xây dựng Quân đội nhân dân Việt Nam về chính trị là gì?',
    'A. Đảng Cộng sản Việt Nam lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội',
    'B. Quân đội tự chủ hoàn toàn về công tác tổ chức cán bộ',
    'C. Thực hiện cơ chế lãnh đạo gián tiếp thông qua các tổ chức xã hội',
    'D. Chỉ tập trung huấn luyện kỹ thuật chiến đấu, tách rời công tác chính trị',
    'Đáp án: A',
    'Giải thích: Đảng lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội là nguyên tắc hiến định.',
    '',
    'Câu 2: Quân đội nhân dân Việt Nam có mấy chức năng cơ bản?',
    'A. 2 chức năng',
    'B. 3 chức năng',
    'C. 4 chức năng',
    'D. 5 chức năng',
    'Đáp án: B',
    'Giải thích: Quân đội ta có 3 chức năng cơ bản: Đội quân chiến đấu, Đội quân công tác và Đội quân lao động sản xuất.',
  ];

  const paragraphsXml = lines
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`
    )
    .join('');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphsXml}<w:sectPr/></w:body>
</w:document>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const zip = new JSZip();
  zip.file('[Content_Types].xml', contentTypesXml);
  zip.file('_rels/.rels', relsXml);
  zip.file('word/document.xml', documentXml);

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  downloadBlob(blob, 'mau-nhap-cau-hoi-word.docx');
}

interface ParsedDocxParagraph {
  text: string;
  hasMarkedPrefixOrText: boolean;
}

function getElementsByLocalName(root: Element | Document, localName: string): Element[] {
  const out: Element[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === 1) {
      const el = node as Element;
      const ln = el.localName || el.nodeName.split(':').pop();
      if (ln === localName) out.push(el);
    }
    for (let i = 0; i < node.childNodes.length; i += 1) {
      walk(node.childNodes[i]);
    }
  };
  walk(root);
  return out;
}

function extractParagraphInfo(pEl: Element): ParsedDocxParagraph {
  const runs = getElementsByLocalName(pEl, 'r');
  let fullText = '';
  let marked = false;

  for (const r of runs) {
    const rPr = getElementsByLocalName(r, 'rPr')[0];
    let runMarked = false;
    if (rPr) {
      const uEls = getElementsByLocalName(rPr, 'u');
      const hasUnderline = uEls.some((u) => {
        const val = u.getAttribute('w:val') ?? u.getAttribute('val') ?? 'single';
        return val !== 'none';
      });
      const hlEls = getElementsByLocalName(rPr, 'highlight');
      const hasHighlight = hlEls.some((h) => {
        const val = h.getAttribute('w:val') ?? h.getAttribute('val') ?? '';
        return Boolean(val && val !== 'none');
      });
      const colorEls = getElementsByLocalName(rPr, 'color');
      const hasRedColor = colorEls.some((c) => {
        const val = (c.getAttribute('w:val') ?? c.getAttribute('val') ?? '').toUpperCase();
        return ['FF0000', 'C00000', 'DC2626', 'B91C1C', '991B1B', 'E11D48'].includes(val);
      });
      if (hasUnderline || hasHighlight || hasRedColor) {
        runMarked = true;
      }
    }

    let runText = '';
    for (let i = 0; i < r.childNodes.length; i += 1) {
      const child = r.childNodes[i];
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      const ln = el.localName || el.nodeName.split(':').pop();
      if (ln === 't' || ln === 'delText') {
        runText += el.textContent ?? '';
      } else if (ln === 'tab') {
        runText += ' ';
      } else if (ln === 'br' || ln === 'cr') {
        runText += '\n';
      }
    }
    if (runMarked && runText.trim()) {
      marked = true;
    }
    fullText += runText;
  }

  // Handle direct text inside w:hyperlink if any
  if (!fullText.trim()) {
    fullText = getElementsByLocalName(pEl, 't')
      .map((t) => t.textContent ?? '')
      .join('');
  }

  return { text: fullText.replace(/\u00a0/g, ' ').trim(), hasMarkedPrefixOrText: marked };
}

function splitInlineOptions(line: string): string[] {
  // Split if a single line contains multiple options like "A. ... B. ... C. ... D. ..."
  const matches = [...line.matchAll(/(?:^|\s)(\*?[ABCD][.)]\s+)/g)];
  if (matches.length <= 1) return [line];
  const parts: string[] = [];
  for (let i = 0; i < matches.length; i += 1) {
    const start = matches[i].index! + (matches[i][0].startsWith(' ') ? 1 : 0);
    const end = i + 1 < matches.length ? matches[i + 1].index! : line.length;
    const chunk = line.slice(start, end).trim();
    if (chunk) parts.push(chunk);
  }
  return parts.length > 0 ? parts : [line];
}

function parseWordParagraphLines(
  paragraphs: ParsedDocxParagraph[]
): { rows: QuestionImportRow[]; errors: string[] } {
  const rows: QuestionImportRow[] = [];
  const errors: string[] = [];

  let currentCategory = '';
  let currentLesson = '';

  interface DraftQuestion {
    content: string;
    options: Partial<Record<OptionLabel, string>>;
    correctOption: OptionLabel | null;
    explanation: string;
    markedCandidates: OptionLabel[];
  }

  let draft: DraftQuestion | null = null;
  let lastField: 'content' | OptionLabel | 'explanation' | null = null;
  let questionNumberCounter = 0;

  const flushDraft = () => {
    if (!draft) return;
    questionNumberCounter += 1;
    const A = draft.options.A?.trim() ?? '';
    const B = draft.options.B?.trim() ?? '';
    const C = draft.options.C?.trim() ?? '';
    const D = draft.options.D?.trim() ?? '';
    const resolvedCorrect =
      draft.correctOption ??
      (draft.markedCandidates.length === 1 ? draft.markedCandidates[0] : null);

    if (!draft.content.trim() || !A || !B || !C || !D || !resolvedCorrect) {
      errors.push(
        `Câu #${questionNumberCounter} ("${draft.content.slice(0, 45)}..."): Thiếu phương án A-D hoặc đáp án đúng (ghi "Đáp án: A/B/C/D" hoặc gạch chân đáp án đúng).`
      );
    } else {
      rows.push({
        categoryName: currentCategory,
        lessonTitle: currentLesson,
        content: draft.content.trim(),
        optionA: A,
        optionB: B,
        optionC: C,
        optionD: D,
        correctOption: resolvedCorrect,
        explanation: draft.explanation.trim(),
        difficulty: 'Cơ bản',
      });
    }
    draft = null;
    lastField = null;
  };

  for (const para of paragraphs) {
    if (!para.text) continue;
    const subLines = para.text
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const rawLine of subLines) {
      // Ignore template banner / instructions
      if (
        /^MẪU NHẬP CÂU HỎI/i.test(rawLine) ||
        /^Hướng dẫn:/i.test(rawLine)
      ) {
        continue;
      }

      const catMatch = rawLine.match(/^Chủ\s*đề\s*[:\-]\s*(.+)$/i);
      if (catMatch) {
        currentCategory = catMatch[1].trim();
        continue;
      }

      const lessonMatch = rawLine.match(/^Bài\s*học\s*[:\-]\s*(.+)$/i);
      if (lessonMatch) {
        currentLesson = lessonMatch[1].trim();
        continue;
      }

      const ansMatch = rawLine.match(
        /^(?:Đáp\s*án(?:\s*đúng)?|ĐA|Trả\s*lời|Key|Answer)\s*[:\-]?\s*([ABCD])(?:\b|[.)])?/i
      );
      if (ansMatch && draft) {
        draft.correctOption = ansMatch[1].toUpperCase() as OptionLabel;
        lastField = null;
        continue;
      }

      const expMatch = rawLine.match(/^(?:Giải\s*thích|Hướng\s*dẫn\s*giải|Ghi\s*chú)\s*[:\-]\s*(.+)$/i);
      if (expMatch && draft) {
        draft.explanation = expMatch[1].trim();
        lastField = 'explanation';
        continue;
      }

      // Check explicit question start: "Câu 1: ...", "Câu hỏi 2. ...", "1. ...", "1) ..."
      const qStartMatch = rawLine.match(
        /^(?:Câu(?:\s*hỏi)?\s*\d+\s*[:.)\-]?|Bài\s*\d+\s*[:.)\-]|\d+\s*[.)])\s*(.+)$/i
      );
      if (qStartMatch) {
        flushDraft();
        draft = {
          content: qStartMatch[1].trim(),
          options: {},
          correctOption: null,
          explanation: '',
          markedCandidates: [],
        };
        lastField = 'content';
        continue;
      }

      // Check options A/B/C/D (supports multiple options on one line)
      const chunks = splitInlineOptions(rawLine);
      const firstOptMatch = chunks[0].match(/^(\*?)([ABCDabcd])\s*[.):]\s*(.+)$/);
      if (firstOptMatch) {
        if (!draft) {
          // Allow question without "Câu X:" if options follow directly? Only if previous line isn't missing
          draft = {
            content: '',
            options: {},
            correctOption: null,
            explanation: '',
            markedCandidates: [],
          };
        }
        for (const chunk of chunks) {
          const optM = chunk.match(/^(\*?)([ABCDabcd])(\*?)\s*[.):]\s*(.+)$/);
          if (!optM) continue;
          const lbl = optM[2].toUpperCase() as OptionLabel;
          let optText = optM[4].trim();
          const hasStar = Boolean(optM[1] || optM[3]);
          const hasInlineTag = /\((?:đúng|correct)\)|\[(?:đúng|correct)\]$/i.test(optText);
          if (hasInlineTag) {
            optText = optText.replace(/\((?:đúng|correct)\)|\[(?:đúng|correct)\]$/i, '').trim();
          }
          draft.options[lbl] = optText;
          lastField = lbl;
          if (hasStar || hasInlineTag) {
            draft.correctOption = lbl;
          } else if (para.hasMarkedPrefixOrText && chunks.length === 1) {
            draft.markedCandidates.push(lbl);
          }
        }
        continue;
      }

      // Continuation text or unnumbered question start
      if (!draft) {
        draft = {
          content: rawLine,
          options: {},
          correctOption: null,
          explanation: '',
          markedCandidates: [],
        };
        lastField = 'content';
      } else if (lastField === 'content') {
        draft.content = `${draft.content} ${rawLine}`.trim();
      } else if (lastField === 'explanation') {
        draft.explanation = `${draft.explanation} ${rawLine}`.trim();
      } else if (lastField && ['A', 'B', 'C', 'D'].includes(lastField)) {
        const key = lastField as OptionLabel;
        draft.options[key] = `${draft.options[key] ?? ''} ${rawLine}`.trim();
      }
    }
  }

  flushDraft();
  return { rows, errors };
}

async function parseDocxQuestions(
  file: File
): Promise<{ rows: QuestionImportRow[]; errors: string[] }> {
  const buf = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    return {
      rows: [],
      errors: [
        'Tệp Word không hợp lệ hoặc là định dạng .doc cũ. Vui lòng lưu dưới dạng .docx (Word 2007 trở lên).',
      ],
    };
  }

  const xmlText = await docFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const bodyEl = getElementsByLocalName(xmlDoc, 'body')[0];
  if (!bodyEl) {
    return { rows: [], errors: ['Không tìm thấy nội dung văn bản trong tệp Word.'] };
  }

  // First inspect tables if present and structured as question rows
  const tableRows: QuestionImportRow[] = [];
  const tables = getElementsByLocalName(bodyEl, 'tbl');
  for (const tbl of tables) {
    const trList = getElementsByLocalName(tbl, 'tr');
    for (const tr of trList) {
      const tcList = getElementsByLocalName(tr, 'tc');
      const cells = tcList.map((tc) =>
        getElementsByLocalName(tc, 'p')
          .map((p) => extractParagraphInfo(p).text)
          .filter(Boolean)
          .join(' ')
          .trim()
      );
      if (cells.length >= 6) {
        // Skip header row
        const firstLower = cells[0].toLowerCase();
        if (firstLower === 'stt' || firstLower.includes('câu hỏi') || firstLower.includes('nội dung')) {
          continue;
        }
        // Detect either [STT, Question, A, B, C, D, Correct, Expl?] or [Question, A, B, C, D, Correct, Expl?]
        const hasStt = /^\d+$/.test(cells[0]) && cells.length >= 7;
        const offset = hasStt ? 1 : 0;
        const content = cells[offset] ?? '';
        const optA = cells[offset + 1] ?? '';
        const optB = cells[offset + 2] ?? '';
        const optC = cells[offset + 3] ?? '';
        const optD = cells[offset + 4] ?? '';
        const corr = normalizeCorrectOption(cells[offset + 5] ?? '');
        const expl = cells[offset + 6] ?? '';
        if (content && optA && optB && optC && optD && corr) {
          tableRows.push({
            categoryName: '',
            lessonTitle: '',
            content,
            optionA: optA,
            optionB: optB,
            optionC: optC,
            optionD: optD,
            correctOption: corr,
            explanation: expl,
            difficulty: 'Cơ bản',
          });
        }
      }
    }
  }

  // Collect paragraphs outside tables (or all paragraphs if no table questions found)
  const directParagraphs: ParsedDocxParagraph[] = [];
  for (let i = 0; i < bodyEl.childNodes.length; i += 1) {
    const node = bodyEl.childNodes[i];
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    const ln = el.localName || el.nodeName.split(':').pop();
    if (ln === 'p') {
      directParagraphs.push(extractParagraphInfo(el));
    } else if (ln === 'tbl' && tableRows.length === 0) {
      // Fallback: if table contains paragraph-style questions inside cells
      const pEls = getElementsByLocalName(el, 'p');
      for (const pEl of pEls) {
        directParagraphs.push(extractParagraphInfo(pEl));
      }
    }
  }

  const parsedParas = parseWordParagraphLines(directParagraphs);
  const combinedRows = [...tableRows, ...parsedParas.rows];

  if (combinedRows.length === 0 && parsedParas.errors.length === 0) {
    return {
      rows: [],
      errors: [
        'Không nhận diện được câu hỏi trắc nghiệm nào trong file Word. Vui lòng trình bày theo mẫu: "Câu 1: ...", "A. ...", "B. ...", "C. ...", "D. ...", "Đáp án: A".',
      ],
    };
  }

  return { rows: combinedRows, errors: parsedParas.errors };
}

export async function parseQuestionsImportFile(
  file: File
): Promise<{ rows: QuestionImportRow[]; errors: string[] }> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  const errors: string[] = [];
  const rows: QuestionImportRow[] = [];

  try {
    if (ext === 'docx') {
      return await parseDocxQuestions(file);
    }
    if (ext === 'doc') {
      return {
        rows: [],
        errors: [
          'Định dạng .doc cũ chưa được hỗ trợ trực tiếp trên trình duyệt. Vui lòng mở file bằng Word và chọn Lưu dưới dạng .docx.',
        ],
      };
    }

    let rawObjects: Record<string, unknown>[] = [];
    if (ext === 'json') {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        return { rows: [], errors: ['Tệp JSON phải là một mảng danh sách câu hỏi.'] };
      }
      rawObjects = parsed as Record<string, unknown>[];
    } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      if (!firstSheet) {
        return { rows: [], errors: ['Tệp Excel không có trang tính nào.'] };
      }
      rawObjects = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheet]);
    } else {
      return {
        rows: [],
        errors: ['Chỉ hỗ trợ định dạng tệp .docx (Word), .xlsx, .xls, .csv hoặc .json.'],
      };
    }

    rawObjects.forEach((obj, idx) => {
      const pick = (...keys: string[]): string => {
        for (const k of keys) {
          if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
            return String(obj[k]).trim();
          }
        }
        return '';
      };

      const content = pick('Nội dung câu hỏi', 'cau_hoi', 'content', 'question');
      const optionA = pick('Phương án A', 'phuong_an_a', 'optionA', 'A');
      const optionB = pick('Phương án B', 'phuong_an_b', 'optionB', 'B');
      const optionC = pick('Phương án C', 'phuong_an_c', 'optionC', 'C');
      const optionD = pick('Phương án D', 'phuong_an_d', 'optionD', 'D');
      const correctOption = normalizeCorrectOption(
        pick('Đáp án đúng', 'dap_an_dung', 'correctOption', 'correct')
      );

      if (!content || !optionA || !optionB || !optionC || !optionD || !correctOption) {
        errors.push(`Dòng ${idx + 2}: Thiếu nội dung câu hỏi, phương án A-D hoặc đáp án đúng (A/B/C/D).`);
        return;
      }

      rows.push({
        categoryName: pick('Chủ đề', 'chu_de', 'categoryName', 'category'),
        lessonTitle: pick('Bài học', 'bai_hoc', 'lessonTitle', 'lesson'),
        content,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        explanation: pick('Giải thích', 'giai_thich', 'explanation'),
        difficulty: normalizeDifficulty(pick('Mức độ', 'muc_do', 'difficulty')),
      });
    });

    return { rows, errors };
  } catch (err) {
    return {
      rows: [],
      errors: [
        err instanceof Error ? `Lỗi đọc tệp nhập: ${err.message}` : 'Không thể phân tích tệp nhập.',
      ],
    };
  }
}
