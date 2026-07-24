import type { CSSProperties } from "react";
import type { BaseSlideProps, FeatureItem } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { Icon } from "./Icon";
import { SlideFrame } from "./SlideFrame";

export interface StepFlowProps extends BaseSlideProps {
  steps: FeatureItem[];
}

export function StepFlow({ no, eyebrow, headline, steps, speakerNotes, takeaway }: StepFlowProps) {
  assertTextWidth("StepFlow", "headline", headline, 80);
  assertCount("StepFlow", "steps", steps.length, 3, 5);
  assertTextList("StepFlow", "steps.title", steps.map((step) => step.title), 24);
  assertTextList("StepFlow", "steps.detail", steps.map((step) => step.detail), 38);

  return (
    <SlideFrame
      component="StepFlow"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div
        className="slide__body step-flow"
        style={{ "--step-columns": steps.length } as CSSProperties}
      >
        {steps.map((step, index) => (
          <section className="step-flow__step source-item" key={step.title} data-source-ref={step.source_ref}>
            <span className="step-flow__number">{index + 1}</span>
            {step.icon && <Icon name={step.icon} />}
            <h2>{step.title}</h2>
            <p>{step.detail}</p>
          </section>
        ))}
      </div>
    </SlideFrame>
  );
}
