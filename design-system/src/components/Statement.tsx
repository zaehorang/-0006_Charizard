import type { BaseSlideProps } from "../types";
import { assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface StatementProps extends BaseSlideProps {
  sub?: string;
  emphasis?: string;
}

function highlighted(text: string, emphasis?: string) {
  if (!emphasis || !text.includes(emphasis)) return text;
  const [before, ...rest] = text.split(emphasis);
  return (
    <>
      {before}
      <mark>{emphasis}</mark>
      {rest.join(emphasis)}
    </>
  );
}

export function Statement({
  no,
  eyebrow,
  headline,
  sub,
  emphasis,
  speakerNotes
}: StatementProps) {
  assertTextWidth("Statement", "headline", headline, 80);
  assertTextWidth("Statement", "sub", sub, 120);

  return (
    <SlideFrame
      component="Statement"
      variant="statement"
      no={no}
      headline={headline}
      speakerNotes={speakerNotes}
    >
      {eyebrow && <p className="statement__eyebrow">{eyebrow}</p>}
      <h1 className="statement__headline">{highlighted(headline, emphasis)}</h1>
      {sub && <p className="statement__sub">{sub}</p>}
    </SlideFrame>
  );
}
