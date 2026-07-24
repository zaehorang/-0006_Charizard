import type { ReactElement } from "react";
import {
  BigNumber,
  BulletList,
  CompareTwoCol,
  Cover,
  DenseTwoCol,
  FlowDiagram,
  MatrixTable,
  SectionDivider,
  Statement,
  StepFlow,
  ThreeUp
} from "./components";
import type { DeckPanel, DeckSlide, ReviewedDeck, SourceBoundText } from "./deck-contract";
import type { SpeakerNote, TextItem } from "./types";

const sourceRef = (ids: string[]) => ids.join(",");

function textItem(block: SourceBoundText): TextItem {
  return {
    text: block.label ? `${block.label} — ${block.text}` : block.text,
    detail: block.detail ?? undefined,
    source_ref: sourceRef(block.source_claim_ids)
  };
}

function featureItem(block: SourceBoundText) {
  return {
    title: block.label || block.text,
    detail: block.label ? [block.text, block.detail].filter(Boolean).join(" ") : block.detail || block.text,
    source_ref: sourceRef(block.source_claim_ids)
  };
}

function contentPanel(panel: DeckPanel) {
  return { title: panel.title, items: panel.items.map(textItem) };
}

function notes(slide: DeckSlide): SpeakerNote[] {
  return slide.speaker_notes.map((note) => ({
    text: note.text,
    source_ref: sourceRef(note.source_claim_ids)
  }));
}

function common(slide: DeckSlide) {
  return {
    no: slide.order,
    eyebrow: slide.eyebrow,
    headline: slide.headline,
    speakerNotes: notes(slide),
    takeaway: slide.takeaway ? textItem(slide.takeaway) : undefined
  };
}

export function renderBodySlide(slide: DeckSlide): ReactElement {
  const props = common(slide);
  switch (slide.component) {
    case "Statement":
      return <Statement key={slide.id} {...props} sub={slide.blocks[0]?.text} />;
    case "SectionDivider":
      return <SectionDivider key={slide.id} {...props} sectionNo={String(slide.order).padStart(2, "0")} sub={slide.blocks[0]?.text} />;
    case "BulletList":
      return <BulletList key={slide.id} {...props} items={slide.blocks.map(textItem)} />;
    case "ThreeUp":
      return <ThreeUp key={slide.id} {...props} items={slide.blocks.map(featureItem)} />;
    case "BigNumber": {
      if (!slide.big_number) throw new Error(`${slide.id}: BigNumber에는 big_number가 필요합니다.`);
      return <BigNumber key={slide.id} {...props} value={slide.big_number.value} label={slide.big_number.label} items={slide.blocks.map(textItem)} />;
    }
    case "CompareTwoCol":
    case "DenseTwoCol": {
      if (slide.panels?.length !== 2) throw new Error(`${slide.id}: 2단 컴포넌트에는 panels 2개가 필요합니다.`);
      const left = contentPanel(slide.panels[0]);
      const right = contentPanel(slide.panels[1]);
      return slide.component === "CompareTwoCol"
        ? <CompareTwoCol key={slide.id} {...props} left={left} right={right} />
        : <DenseTwoCol key={slide.id} {...props} left={left} right={right} />;
    }
    case "MatrixTable":
      return (
        <MatrixTable
          key={slide.id}
          {...props}
          columns={slide.columns ?? []}
          rows={(slide.rows ?? []).map((row) => ({ cells: row.cells, source_ref: sourceRef(row.source_claim_ids) }))}
        />
      );
    case "StepFlow":
      return <StepFlow key={slide.id} {...props} steps={slide.blocks.map(featureItem)} />;
    case "FlowDiagram": {
      const nodes = slide.blocks.map((block, index) => ({
        id: `n${index + 1}`,
        title: block.label || block.text,
        detail: block.label ? block.text : block.detail ?? undefined,
        source_ref: sourceRef(block.source_claim_ids)
      }));
      const edges = slide.edges?.length
        ? slide.edges
        : nodes.slice(0, -1).map((node, index) => ({ from: node.id, to: nodes[index + 1].id }));
      return <FlowDiagram key={slide.id} {...props} nodes={nodes} edges={edges} />;
    }
  }
}

export function renderDeck(deck: ReviewedDeck): ReactElement[] {
  const meta = deck.metadata;
  const coverHeadline = meta.cover_title_lines?.length ? meta.cover_title_lines.join("\n") : meta.title;
  return [
    <Cover
      key="system-cover"
      headline={coverHeadline}
      sub={meta.subtitle}
      meta={[
        ...(meta.presenter ? [{ label: "발표", value: meta.presenter }] : []),
        ...(meta.organization ? [{ label: "팀", value: meta.organization }] : []),
        ...(meta.date ? [{ label: "날짜", value: meta.date }] : [])
      ]}
    />,
    ...deck.slides.sort((a, b) => a.order - b.order).map(renderBodySlide),
    <SectionDivider key="system-thanks" headline={meta.thanks_title} />
  ];
}
