import type { BaseSlideProps, TableRow } from "../types";
import { assertCount, assertTextList, assertTextWidth } from "../runtime/capacity";
import { SlideFrame } from "./SlideFrame";

export interface MatrixTableProps extends BaseSlideProps {
  columns: string[];
  rows: TableRow[];
}

export function MatrixTable({
  no,
  eyebrow,
  headline,
  columns,
  rows,
  speakerNotes,
  takeaway
}: MatrixTableProps) {
  assertTextWidth("MatrixTable", "headline", headline, 80);
  assertCount("MatrixTable", "columns", columns.length, 2, 5);
  assertCount("MatrixTable", "rows", rows.length, 3, 6);
  assertTextList("MatrixTable", "columns", columns, 24);
  rows.forEach((row, index) => {
    assertCount(`MatrixTable.rows[${index}]`, "cells", row.cells.length, columns.length, columns.length);
    assertTextList("MatrixTable", `rows[${index}].cells`, row.cells, 34);
  });

  return (
    <SlideFrame
      component="MatrixTable"
      no={no}
      eyebrow={eyebrow}
      headline={headline}
      speakerNotes={speakerNotes}
      takeaway={takeaway}
    >
      <div className="slide__body">
        <table className="matrix">
          <thead>
            <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr className="source-item" key={rowIndex} data-source-ref={row.source_ref}>
                {row.cells.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SlideFrame>
  );
}
