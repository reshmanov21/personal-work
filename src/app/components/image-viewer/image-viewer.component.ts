import {ChangeDetectionStrategy, Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';
import { faAngleLeft, faAngleRight, faAngleUp } from '@fortawesome/free-solid-svg-icons';

/**
 * @title Dialog with header, scrollable content and actions
 */
@Component({
  selector: "app-image-viewer",
  templateUrl: "./image-viewer.component.html",
  styleUrls: ["./image-viewer.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageViewerComponent {
  currentIndex = 0;
  faAngleLeft = faAngleLeft;
  faAngleRight = faAngleRight;
  constructor(@Inject(MAT_DIALOG_DATA) public data: { imgSrc: string[] }) {}

  changeImage(action: "NEXT" | "PREVIOUS") {
    switch (action) {
      case "NEXT":
        let newIndex = this.currentIndex + 1;
        this.currentIndex = newIndex >= this.data.imgSrc.length ? 0 : newIndex;
        break;
      case "PREVIOUS":
        let prevNewIndex = this.currentIndex - 1;
        this.currentIndex =
          prevNewIndex < 0 ? this.data.imgSrc.length - 1 : prevNewIndex;
        break;
    }
  }
}
