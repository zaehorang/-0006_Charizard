import type { BaseSlideProps, ContentPanel } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface CompareTwoColProps extends BaseSlideProps {
  left: ContentPanel;
  right: ContentPanel;
}

export function CompareTwoCol({
  no,
  eyebrow,
  headline,
  left,
  right,
  speakerNotes,
  takeaway
}: CompareTwoColProps) {
  assertTextWidth("CompareTwoCol", "headline", headline, 80);
  assertTextWidth("CompareTwoCol", "left.title", left.title, 32);
  assertTextWidth("CompareTwoCol", "right.title", right.title, 32);
  assertCount("CompareTwoCol", "left.items", left.items.length, 2, 4);
  assertCount("CompareTwoCol", "right.items", right.items.length, 2, 4);
  assertTextList("CompareTwoCol", "left.items", left.items.map((item) => item.text), 52);
  assertTextList("CompareTwoCol", "right.items", right.items.map((item) => item.text), 52);

  return (
    <SlideFrame
      component="CompareTwoCol"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body compare">
        {[left, right].map((panel) => (
          <section className="compare__panel" key={panel.title}>
            <h2>{panel.title}</h2>
            <ul>
              {panel.items.map((item, index) => (
                <li className="source-item" key={index} data-source-ref={item.source_ref}>
                  {item.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SlideFrame>
  );
}
