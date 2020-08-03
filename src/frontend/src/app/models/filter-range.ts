export class FilterRange {
  constructor(public from?: number | undefined, public to?: number | undefined) {}

  public reset(): void {
    this.from = undefined;
    this.to = undefined;
  }
}
