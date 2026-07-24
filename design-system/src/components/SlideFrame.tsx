import type { PropsWithChildren } from "react";
import type { BaseSlideProps } from "../types";

interface SlideFrameProps extends BaseSlideProps {
  component: string;
  variant?: "default" | "cover" | "divider" | "statement";
}

export function SlideFrame({
  children,
  component,
  variant = "default",
  no,
  eyebrow,
  headline,
  speakerNotes,
  takeaway
}: PropsWithChildren<SlideFrameProps>) {
  return (
    <article
      className={`slide slide--${variant} slide--${component.toLowerCase()}`}
      data-component={component}
      data-no={no}
    >
      {variant === "default" && (
        <header className="slide__header">
          <span className="slide__rail" aria-hidden="true" />
          <div>
            {eyebrow && <p className="slide__eyebrow">{eyebrow}</p>}
            <h1 className="slide__headline">{headline}</h1>
          </div>
        </header>
      )}
      {children}
      {takeaway && (
        <aside className="slide__takeaway source-item" data-source-ref={takeaway.source_ref}>
          {takeaway.detail && <strong>{takeaway.detail}</strong>}
          <span>{takeaway.text}</span>
        </aside>
      )}
      {no != null && <span className="slide__number">{String(no).padStart(2, "0")}</span>}
      {speakerNotes?.length ? (
        <aside className="speaker-notes" data-speaker-notes hidden>
          {speakerNotes.map((note, index) => (
            <p key={index} data-source-ref={note.source_ref}>
              {note.text}
            </p>
          ))}
        </aside>
      ) : null}
    </article>
  );
}
