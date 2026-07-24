export type ComponentName =
  | "Statement"
  | "SectionDivider"
  | "BulletList"
  | "ThreeUp"
  | "BigNumber"
  | "CompareTwoCol"
  | "DenseTwoCol"
  | "MatrixTable"
  | "StepFlow"
  | "FlowDiagram";

export interface SourceBoundText {
  label: string;
  text: string;
  detail?: string | null;
  source_claim_ids: string[];
}

export interface DeckPanel {
  title: string;
  items: SourceBoundText[];
}

export interface DeckRow {
  cells: string[];
  source_claim_ids: string[];
}

export interface DeckEdge {
  from: string;
  to: string;
  label?: string | null;
}

export interface DeckSlide {
  id: string;
  storyline_unit_id: string;
  order: number;
  component: ComponentName;
  eyebrow: string;
  headline: string;
  source_claim_ids: string[];
  blocks: SourceBoundText[];
  panels?: DeckPanel[];
  columns?: string[];
  rows?: DeckRow[];
  edges?: DeckEdge[];
  big_number?: { value: string; label: string } | null;
  takeaway?: SourceBoundText | null;
  speaker_notes: Array<{ text: string; source_claim_ids: string[] }>;
}

export interface ReviewedDeck {
  schema_version: "1.0";
  prompt_version: string;
  run_id: string;
  approval_sha256: string;
  metadata: {
    title: string;
    subtitle: string;
    presenter: string;
    organization: string;
    date: string;
    cover_title_lines?: string[] | null;
    thanks_title: string;
  };
  slides: DeckSlide[];
  review_status: "pass" | "revise" | "needs_reapproval";
  review_issues?: string[];
}

export function assertReviewedDeck(value: unknown): asserts value is ReviewedDeck {
  if (!value || typeof value !== "object") throw new Error("Deck JSON은 객체여야 합니다.");
  const deck = value as Partial<ReviewedDeck>;
  if (deck.schema_version !== "1.0") throw new Error("지원하지 않는 schema_version입니다.");
  if (deck.review_status !== "pass") throw new Error(`review_status가 pass가 아닙니다: ${deck.review_status}`);
  if (!deck.metadata?.title) throw new Error("metadata.title이 필요합니다.");
  if (!Array.isArray(deck.slides) || deck.slides.length === 0) throw new Error("본문 slides가 필요합니다.");
  const seen = new Set<string>();
  for (const slide of deck.slides) {
    if (!slide.id || seen.has(slide.id)) throw new Error(`중복되거나 비어 있는 slide id: ${slide.id}`);
    seen.add(slide.id);
    if (!slide.headline || !slide.storyline_unit_id) throw new Error(`${slide.id}: headline과 storyline_unit_id가 필요합니다.`);
    if (!Array.isArray(slide.source_claim_ids) || slide.source_claim_ids.length === 0) {
      throw new Error(`${slide.id}: source_claim_ids가 필요합니다.`);
    }
  }
}
