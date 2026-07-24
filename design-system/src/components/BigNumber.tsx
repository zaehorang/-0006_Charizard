import type { BaseSlideProps, TextItem } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface BigNumberProps extends BaseSlideProps {
  value: string;
  label: string;
  items?: TextItem[];
}

export function BigNumber({
  no,
  eyebrow,
  headline,
  value,
  label,
  items = [],
  speakerNotes,
  takeaway
}: BigNumberProps) {
  assertTextWidth("BigNumber", "headline", headline, 80);
  assertTextWidth("BigNumber", "value", value, 14);
  assertTextWidth("BigNumber", "label", label, 56);
  assertCount("BigNumber", "items", items.length, 0, 2);
  assertTextList("BigNumber", "items.text", items.map((item) => item.text), 64);

  return (
    <SlideFrame
      component="BigNumber"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body big-number">
        <div className="big-number__figure">
          <span className="big-number__value">{value}</span>
          <p className="big-number__label">{label}</p>
        </div>
        <div className="big-number__items">
          {items.map((item, index) => (
            <p className="source-item" key={index} data-source-ref={item.source_ref}>
              {item.text}
            </p>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}
