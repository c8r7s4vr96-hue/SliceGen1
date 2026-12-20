export interface SourceTagSummary {
  verifiedCount: number;
  unverifiedCount: number;
  totalTags: number;
  verifiedTags: string[];
}

export const UNVERIFIED_TAG = '[Chưa rõ nguồn - cần kiểm tra]';

// Matches `[Bài X - Mục Y - Trang Z]` (tolerant of spacing and Vietnamese diacritics)
export const SOURCE_TAG_REGEX =
  /\[(?:Chưa rõ nguồn\s*-\s*cần kiểm tra|Bài\s+[^\]]+?-\s*Mục\s+[^\]]+?-\s*Trang\s+[^\]]+?)\]/gi;

export const UNVERIFIED_TAG_REGEX = /^\[Chưa rõ nguồn\s*-\s*cần kiểm tra\]$/i;

export function analyzeSourceTags(markdown: string): SourceTagSummary {
  if (!markdown) {
    return { verifiedCount: 0, unverifiedCount: 0, totalTags: 0, verifiedTags: [] };
  }

  const matches = markdown.match(SOURCE_TAG_REGEX) ?? [];
  let verifiedCount = 0;
  let unverifiedCount = 0;
  const uniqueVerified = new Set<string>();

  for (const tag of matches) {
    if (UNVERIFIED_TAG_REGEX.test(tag)) {
      unverifiedCount += 1;
    } else {
      verifiedCount += 1;
      uniqueVerified.add(tag);
    }
  }

  return {
    verifiedCount,
    unverifiedCount,
    totalTags: verifiedCount + unverifiedCount,
    verifiedTags: Array.from(uniqueVerified),
  };
}

export function validatePageRange(fromPage: string, toPage: string): string | null {
  const fromTrim = fromPage.trim();
  const toTrim = toPage.trim();
  if (!fromTrim || !toTrim) return null;

  const fromNum = Number(fromTrim);
  const toNum = Number(toTrim);
  if (!Number.isFinite(fromNum) || !Number.isFinite(toNum)) {
    return null;
  }
  if (toNum < fromNum) {
    return 'Lỗi số trang';
  }
  return null;
}

export function slugifyFilename(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}
