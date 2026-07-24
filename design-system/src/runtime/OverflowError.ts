export interface OverflowDetails {
  component: string;
  field: string;
  got: number | string;
  max: number;
  min?: number;
}

export class OverflowError extends Error {
  readonly details: OverflowDetails;

  constructor(details: OverflowDetails) {
    const range = details.min == null ? `max ${details.max}` : `${details.min}..${details.max}`;
    super(`${details.component}.${details.field} overflow: got ${details.got}, expected ${range}`);
    this.name = "OverflowError";
    this.details = details;
  }
}
