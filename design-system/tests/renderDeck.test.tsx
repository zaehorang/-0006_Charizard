import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import fixture from "../../schemas/fixtures/reviewed-deck.valid.json";
import { assertReviewedDeck } from "../src/deck-contract";
import { renderDeck } from "../src/renderDeck";

describe("ReviewedDeck React renderer", () => {
  it("renders system pages and every reviewed body slide", () => {
    assertReviewedDeck(fixture);
    const html = renderToStaticMarkup(<>{renderDeck(fixture)}</>);

    expect((html.match(/class="slide /g) ?? []).length).toBe(fixture.slides.length + 2);
    expect(html).toContain("data-component=\"Cover\"");
    expect(html).toContain("data-component=\"MatrixTable\"");
    expect(html).toContain("data-source-ref=\"c73,c74\"");
    expect(html).toContain("감사합니다");
  });

  it("rejects a deck that has not passed content review", () => {
    const invalid = { ...fixture, review_status: "revise" };
    expect(() => assertReviewedDeck(invalid)).toThrow(/pass가 아닙니다/);
  });
});
