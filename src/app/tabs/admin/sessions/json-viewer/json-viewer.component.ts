import { Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-json-viewer',
  templateUrl: './json-viewer.component.html',
  styleUrls: ['./json-viewer.component.scss'],
})
export class JsonViewerComponent {
  constructor(@Inject(MAT_BOTTOM_SHEET_DATA) public json: unknown) {}

  public rowCount(json: string): number {
    return Math.min(32, json.match(/\n/gm).length + 1);
  }
}
