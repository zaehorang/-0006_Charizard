import type { BaseSlideProps, TextItem } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface BulletListProps extends BaseSlideProps {
  items: TextItem[];
}

export function BulletList({
  no,
  eyebrow,
  headline,
  items,
  speakerNotes,
  takeaway
}: BulletListProps) {
  assertTextWidth("BulletList", "headline", headline, 80);
  assertCount("BulletList", "items", items.length, 2, 4);
  assertTextList("BulletList", "items.text", items.map((item) => item.text), 76);
  assertTextList("BulletList", "items.detail", items.map((item) => item.detail), 90);

  return (
    <SlideFrame
      component="BulletList"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body">
        <ol className="bullet-list">
          {items.map((item, index) => (
            <li className="bullet-list__item source-item" key={index} data-source-ref={item.source_ref}>
              <span className="bullet-list__marker">{index + 1}</span>
              <span>
                {item.text}
                {item.detail && <small className="bullet-list__detail">{item.detail}</small>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </SlideFrame>
  );
}
