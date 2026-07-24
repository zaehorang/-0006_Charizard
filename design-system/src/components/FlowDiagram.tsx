import type { CSSProperties } from "react";
import type { BaseSlideProps, FlowEdge, FlowNode } from "../types";
import { OverflowError } from "../runtime/OverflowError";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { Icon } from "./Icon";
import { SlideFrame } from "./SlideFrame";

export interface FlowDiagramProps extends BaseSlideProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export function FlowDiagram({
  no,
  eyebrow,
  headline,
  nodes,
  edges,
  speakerNotes,
  takeaway
}: FlowDiagramProps) {
  assertTextWidth("FlowDiagram", "headline", headline, 80);
  assertCount("FlowDiagram", "nodes", nodes.length, 3, 5);
  assertCount("FlowDiagram", "edges", edges.length, 2, 6);
  assertTextList("FlowDiagram", "nodes.title", nodes.map((node) => node.title), 24);
  assertTextList("FlowDiagram", "nodes.detail", nodes.map((node) => node.detail), 32);
  const ids = new Set(nodes.map((node) => node.id));
  edges.forEach((edge, index) => {
    if (!ids.has(edge.from) || !ids.has(edge.to)) {
      throw new OverflowError({
        component: "FlowDiagram",
        field: `edges[${index}]`,
        got: `${edge.from}->${edge.to}`,
        max: nodes.length
      });
    }
  });

  return (
    <SlideFrame
      component="FlowDiagram"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body flow">
        <div
          className="flow__nodes"
          style={{ "--flow-columns": nodes.length } as CSSProperties}
        >
          {nodes.map((node) => (
            <section className="flow__node source-item" key={node.id} data-source-ref={node.source_ref}>
              {node.icon && <Icon name={node.icon} />}
              <h2>{node.title}</h2>
              {node.detail && <p>{node.detail}</p>}
            </section>
          ))}
        </div>
        <div className="flow__edges" aria-label="노드 연결 관계">
          {edges.map((edge, index) => (
            <span className="flow__edge" key={`${edge.from}-${edge.to}-${index}`}>
              {edge.from} → {edge.to}{edge.label ? ` · ${edge.label}` : ""}
            </span>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}
