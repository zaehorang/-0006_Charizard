import type { BaseSlideProps, FeatureItem } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { Icon } from "./Icon";
import { SlideFrame } from "./SlideFrame";

export interface ThreeUpProps extends BaseSlideProps {
  items: FeatureItem[];
}

export function ThreeUp({ no, eyebrow, headline, items, speakerNotes, takeaway }: ThreeUpProps) {
  assertTextWidth("ThreeUp", "headline", headline, 80);
  assertCount("ThreeUp", "items", items.length, 3, 3);
  assertTextList("ThreeUp", "items.title", items.map((item) => item.title), 24);
  assertTextList("ThreeUp", "items.detail", items.map((item) => item.detail), 44);

  return (
    <SlideFrame
      component="ThreeUp"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body three-up">
        {items.map((item) => (
          <section className="three-up__item source-item" key={item.title} data-source-ref={item.source_ref}>
            {item.icon && <Icon name={item.icon} />}
            <h2>{item.title}</h2>
            <p>{item.detail}</p>
          </section>
        ))}
      </div>
    </SlideFrame>
  );
}
