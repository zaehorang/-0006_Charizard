import type { ComponentType } from "react";
import catalogData from "../catalog.json";
import {
  BigNumber,
  BulletList,
  ChartFocus,
  CompareTwoCol,
  Cover,
  DenseTwoCol,
  FlowDiagram,
  MatrixTable,
  SectionDivider,
  Statement,
  StepFlow,
  ThreeUp
} from "./components";
import { ErrorBoundary } from "./ErrorBoundary";

type CatalogComponent = ComponentType<Record<string, unknown>>;
const asCatalogComponent = (component: unknown) => component as CatalogComponent;

const registry: Record<string, CatalogComponent> = {
  BigNumber: asCatalogComponent(BigNumber),
  BulletList: asCatalogComponent(BulletList),
  ChartFocus: asCatalogComponent(ChartFocus),
  CompareTwoCol: asCatalogComponent(CompareTwoCol),
  Cover: asCatalogComponent(Cover),
  DenseTwoCol: asCatalogComponent(DenseTwoCol),
  FlowDiagram: asCatalogComponent(FlowDiagram),
  MatrixTable: asCatalogComponent(MatrixTable),
  SectionDivider: asCatalogComponent(SectionDivider),
  Statement: asCatalogComponent(Statement),
  StepFlow: asCatalogComponent(StepFlow),
  ThreeUp: asCatalogComponent(ThreeUp)
};

const catalog = catalogData as {
  components: Array<{
    name: string;
    when: string;
    example: Record<string, unknown>;
  }>;
};

const overflowFixture = {
  no: 99,
  eyebrow: "OVERFLOW FIXTURE",
  headline: "이 슬라이드는 요약하지 않고 반드시 오류를 발생시켜야 합니다",
  items: [
    { text: "첫 번째 근거" },
    { text: "두 번째 근거" },
    { text: "세 번째 근거" },
    { text: "네 번째 근거" },
    { text: "다섯 번째 근거" }
  ]
};

export function App() {
  const showOverflowFixture = new URLSearchParams(window.location.search).has("overflow");

  if (showOverflowFixture) {
    return (
      <ErrorBoundary>
        <BulletList {...overflowFixture} />
      </ErrorBoundary>
    );
  }

  return (
    <main className="gallery">
      <header className="gallery__header">
        <h1>Red Slide Design System</h1>
        <p>첨부된 17장 레퍼런스에서 추출한 12개 레이아웃 · 1280×720</p>
      </header>
      <div className="gallery__grid">
        {catalog.components.map((entry) => {
          const Slide = registry[entry.name];
          if (!Slide) return null;
          return (
            <section className="gallery__card" key={entry.name}>
              <h2>{entry.name}</h2>
              <div className="gallery__viewport">
                <ErrorBoundary>
                  <Slide {...entry.example} />
                </ErrorBoundary>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
