export function onlyUnique(value: string, index: number, self: string[]): boolean {
  return self.indexOf(value) === index;
}
