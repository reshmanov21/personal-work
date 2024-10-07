import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-rating-item',
  templateUrl: './rating-item.component.html',
  styleUrls: ['./rating-item.component.scss']
})
export class RatingItemComponent implements OnChanges {

  @Input() rating!: number;

  @Input() totalScore: number; 
  
  public progressPercentage: number;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rating'] || changes['totalScore']) {
      this.progressPercentage = this.totalScore > 0 ? (this.rating / this.totalScore) * 100 : 0;
    }
  }


  getProgressColor(): string {
    if (this.progressPercentage <= 40) {
      return '#fa9393'; // Red for low progress
    } else if (this.progressPercentage < 80) {
      return '#f1d77d'; // Light Red
    } else {
      return '#9bde7b'; // Green for high progress
    }
  }

  getArray(total: number): number[] {
    return new Array(total);
  }

}
