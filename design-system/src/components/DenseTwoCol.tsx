import type { BaseSlideProps, ContentPanel } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface DenseTwoColProps extends BaseSlideProps {
  left: ContentPanel;
  right: ContentPanel;
}

export function DenseTwoCol({
  no,
  eyebrow,
  headline,
  left,
  right,
  speakerNotes,
  takeaway
}: DenseTwoColProps) {
  assertTextWidth("DenseTwoCol", "headline", headline, 80);
  assertTextWidth("DenseTwoCol", "left.title", left.title, 36);
  assertTextWidth("DenseTwoCol", "right.title", right.title, 36);
  assertCount("DenseTwoCol", "left.items", left.items.length, 2, 4);
  assertCount("DenseTwoCol", "right.items", right.items.length, 2, 4);
  for (const [field, panel] of [["left", left], ["right", right]] as const) {
    assertTextList("DenseTwoCol", `${field}.items.text`, panel.items.map((item) => item.text), 68);
    assertTextList("DenseTwoCol", `${field}.items.detail`, panel.items.map((item) => item.detail), 72);
  }

  return (
    <SlideFrame
      component="DenseTwoCol"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body dense-two-col">
        {[left, right].map((panel) => (
          <section className="dense-panel" key={panel.title}>
            <h2>{panel.title}</h2>
            <ul>
              {panel.items.map((item, index) => (
                <li className="source-item" key={index} data-source-ref={item.source_ref}>
                  {item.text}
                  {item.detail && <small>{item.detail}</small>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SlideFrame>
  );
}
