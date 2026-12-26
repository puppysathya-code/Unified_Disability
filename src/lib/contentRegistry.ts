import rawRegistry from '@/data/contentRegistry.json';

export type ContentCategory =
  | 'scheme'
  | 'go'
  | 'insurance'
  | 'identity'
  | 'legal'
  | 'directory';

export type ContentStatus = 'verified' | 'review_due' | 'draft' | 'archived';

export interface ContentRegistryItem {
  id: string;
  title_ta: string;
  title_en: string;
  description_ta: string;
  description_en: string;
  category: ContentCategory;
  official_source_url: string;
  source_document_number: string;
  published_date: string;
  verified_date: string;
  review_due_date: string;
  status: ContentStatus;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

export const CONTENT_FIELD_ORDER: (keyof ContentRegistryItem)[] = [
  'id',
  'title_ta',
  'title_en',
  'description_ta',
  'description_en',
  'category',
  'official_source_url',
  'source_document_number',
  'published_date',
  'verified_date',
  'review_due_date',
  'status',
  'created_by',
  'updated_by',
  'created_at',
  'updated_at'
];

export const CONTENT_CATEGORIES: { id: 'all' | ContentCategory; en: string; ta: string }[] = [
  { id: 'all', en: 'All Categories', ta: 'அனைத்து வகைகளும்' },
  { id: 'scheme', en: 'Welfare Schemes', ta: 'நலத்திட்டங்கள்' },
  { id: 'insurance', en: 'Health Insurance', ta: 'மருத்துவக் காப்பீடு' },
  { id: 'go', en: 'Government Orders (2026)', ta: 'அரசாணைகள் (2026)' },
  { id: 'identity', en: 'ID Cards & UDID Data', ta: 'அடையாள அட்டை & UDID தரவு' },
  { id: 'directory', en: 'Official Directories', ta: 'அதிகாரப்பூர்வ அடைவுகள்' },
  { id: 'legal', en: 'Laws & Rights', ta: 'சட்டங்கள் & உரிமைகள்' }
];

export const CONTENT_STATUSES: { id: 'all' | ContentStatus; en: string; ta: string }[] = [
  { id: 'all', en: 'All Statuses', ta: 'அனைத்து நிலைகளும்' },
  { id: 'verified', en: 'Verified', ta: 'சரிபார்க்கப்பட்டது' },
  { id: 'review_due', en: 'Review Due', ta: 'மறுஆய்வு தேவை' },
  { id: 'draft', en: 'Draft', ta: 'வரைவு' },
  { id: 'archived', en: 'Archived', ta: 'காப்பகம்' }
];

export const CONTENT_REGISTRY: ContentRegistryItem[] = rawRegistry as ContentRegistryItem[];

export function getContentRecordById(id: string): ContentRegistryItem | undefined {
  return CONTENT_REGISTRY.find((r) => r.id === id);
}

export function getEffectiveStatus(item: ContentRegistryItem, todayIso = new Date().toISOString().slice(0, 10)): ContentStatus {
  if (item.status === 'verified' && item.review_due_date && item.review_due_date < todayIso) {
    return 'review_due';
  }
  return item.status;
}

export function filterContentRegistry(
  items: ContentRegistryItem[],
  opts: { category?: string; status?: string; q?: string; id?: string }
): ContentRegistryItem[] {
  const category = (opts.category || 'all').trim().toLowerCase();
  const status = (opts.status || 'all').trim().toLowerCase();
  const id = (opts.id || '').trim();
  const q = (opts.q || '').trim().toLowerCase();

  return items.filter((item) => {
    if (id && item.id !== id) return false;
    if (category !== 'all' && item.category !== category) return false;
    const effective = getEffectiveStatus(item);
    if (status !== 'all' && effective !== status && item.status !== status) return false;
    if (!q) return true;
    const hay = [
      item.id,
      item.title_ta,
      item.title_en,
      item.description_ta,
      item.description_en,
      item.category,
      item.source_document_number,
      item.official_source_url
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function csvCell(v: string): string {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function contentRegistryToCsv(items: ContentRegistryItem[]): string {
  const header = CONTENT_FIELD_ORDER.join(',');
  const lines = items.map((item) => CONTENT_FIELD_ORDER.map((k) => csvCell(item[k])).join(','));
  return `${header}\r\n${lines.join('\r\n')}`;
}
