export type IconName =
  | "document"
  | "growth"
  | "people"
  | "search"
  | "shield"
  | "spark"
  | "target";

export interface SpeakerNote {
  text: string;
  source_ref?: string;
}

export interface BaseSlideProps {
  no?: number;
  eyebrow?: string;
  headline: string;
  speakerNotes?: SpeakerNote[];
  takeaway?: TextItem;
}

export interface TextItem {
  text: string;
  detail?: string;
  source_ref?: string;
  icon?: IconName;
}

export interface FeatureItem {
  title: string;
  detail: string;
  source_ref?: string;
  icon?: IconName;
}

export interface ContentPanel {
  title: string;
  items: TextItem[];
}

export interface ChartSeries {
  name: string;
  values: number[];
}

export interface ChartSpec {
  type: "bar" | "line" | "doughnut";
  x: string[];
  series: ChartSeries[];
  unit?: string;
}

export interface FlowNode {
  id: string;
  title: string;
  detail?: string;
  source_ref?: string;
  icon?: IconName;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

export interface TableRow {
  cells: string[];
  source_ref?: string;
}
