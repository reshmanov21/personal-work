export class ValueListItem {
  constructor(public name: string, public selected = false) {}
}

export function stripTranscriptText(text: string): string {
  return text
    .replace(/[^\w\d "-]/g, ' ')
    .replace('  ', ' ')
    .trim();
}
