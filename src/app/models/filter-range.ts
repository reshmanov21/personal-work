export class FilterRange {
  public get hasValue(): boolean {
    return typeof this.from === 'number' || typeof this.to === 'number';
  }

  constructor(public from?: number | undefined, public to?: number | undefined) {}

  public reset(): void {
    this.from = undefined;
    this.to = undefined;
  }
}
