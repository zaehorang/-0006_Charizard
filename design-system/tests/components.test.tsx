import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BulletList } from "../src/components/BulletList";
import { FlowDiagram } from "../src/components/FlowDiagram";
import { StepFlow } from "../src/components/StepFlow";
import { OverflowError } from "../src/runtime/OverflowError";

describe("slide components", () => {
  it("keeps source references in the rendered DOM", () => {
    const { container } = render(
      <BulletList
        headline="근거를 그대로 보존합니다"
        items={[
          { text: "첫 번째 근거", source_ref: "report:p1" },
          { text: "두 번째 근거", source_ref: "report:p2" }
        ]}
      />
    );
    expect(container.querySelectorAll("[data-source-ref]").length).toBe(2);
  });

  it("rejects a fifth bullet instead of truncating it", () => {
    expect(() =>
      render(
        <BulletList
          headline="용량 초과"
          items={Array.from({ length: 5 }, (_, index) => ({ text: `근거 ${index + 1}` }))}
        />
      )
    ).toThrow(OverflowError);
  });

  it("rejects a sixth step instead of shrinking text", () => {
    expect(() =>
      render(
        <StepFlow
          headline="너무 많은 단계"
          steps={Array.from({ length: 6 }, (_, index) => ({
            title: `단계 ${index + 1}`,
            detail: "단계 설명"
          }))}
        />
      )
    ).toThrow(OverflowError);
  });

  it("rejects edges that point to an unknown node", () => {
    expect(() =>
      render(
        <FlowDiagram
          headline="잘못된 연결"
          nodes={[
            { id: "a", title: "A" },
            { id: "b", title: "B" },
            { id: "c", title: "C" }
          ]}
          edges={[
            { from: "a", to: "b" },
            { from: "b", to: "missing" }
          ]}
        />
      )
    ).toThrow(OverflowError);
  });
});
