import type { BaseSlideProps } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface CoverProps extends BaseSlideProps {
  sub?: string;
  meta?: Array<{ label: string; value: string }>;
}

export function Cover({ no, headline, sub, meta = [], speakerNotes }: CoverProps) {
  assertTextWidth("Cover", "headline", headline, 64);
  assertTextWidth("Cover", "sub", sub, 100);
  assertCount("Cover", "meta", meta.length, 0, 3);
  assertTextList("Cover", "meta", meta.flatMap((item) => [item.label, item.value]), 36);

  return (
    <SlideFrame
      component="Cover"
      variant="cover"
      no={no}
      headline={headline}
      speakerNotes={speakerNotes}
    >
      <div className="cover__content">
        <h1 className="cover__headline">{headline}</h1>
        {sub && <p className="cover__sub">{sub}</p>}
      </div>
      {meta.length > 0 && (
        <dl className="cover__meta">
          {meta.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </SlideFrame>
  );
}
