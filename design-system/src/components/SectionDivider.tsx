import type { BaseSlideProps } from "../types";
import { assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface SectionDividerProps extends BaseSlideProps {
  sectionNo?: string;
  sub?: string;
}

export function SectionDivider({
  no,
  headline,
  sectionNo,
  sub,
  speakerNotes
}: SectionDividerProps) {
  assertTextWidth("SectionDivider", "headline", headline, 72);
  assertTextWidth("SectionDivider", "sectionNo", sectionNo, 8);
  assertTextWidth("SectionDivider", "sub", sub, 100);

  return (
    <SlideFrame
      component="SectionDivider"
      variant="divider"
      no={no}
      headline={headline}
      speakerNotes={speakerNotes}
    >
      {sectionNo && <span className="divider__number">{sectionNo}</span>}
      <h1 className="divider__headline">{headline}</h1>
      {sub && <p className="divider__sub">{sub}</p>}
    </SlideFrame>
  );
}
