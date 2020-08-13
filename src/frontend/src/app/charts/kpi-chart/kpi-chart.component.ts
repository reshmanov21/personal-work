import { Component } from '@angular/core';
import { Chart, BaseChartDataPoint, ChartSize, ChartMetadata } from 'src/app/models/chart';
import {
  faCaretUp,
  faCaretDown,
  faEquals,
  faCheck,
  faTimes,
  faCircle,
  faMinus,
  IconDefinition,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-kpi-chart',
  template: `
    <h2 *ngIf="name" [class]="'mb-2 whitespace-no-wrap'">
      {{ name }}
    </h2>
    <p *ngIf="id" [class]="'mb-1 whitespace-no-wrap text-lg'">
      {{ id }}
    </p>
    <div class="flex items-center">
      <fa-icon *ngIf="icon" [icon]="icon" [class]="'text-2xl ' + iconColour"></fa-icon>
      <p class="ml-4 text-4xl">
        {{ value }}
      </p>
    </div>
  `,
  styles: [],
})
export class KpiChartComponent implements Chart {
  private metadata: ChartMetadata;

  public goodColour = 'text-green-500';
  public badColour = 'text-red-500';
  public normalColour = 'text-gray-600';

  public name: string;
  public id: string;
  public value: number;

  public icon = faCaretUp;
  public iconColour = '';

  availableSizes: ChartSize[];

  updateSize(_size: ChartSize): void {}

  updateMetadata(metadata: ChartMetadata): void {
    this.metadata = metadata;
    this.name = metadata.name;
  }

  updateData(data: BaseChartDataPoint[]): void {
    this.id = data[0].id;
    this.value = data[0].value;

    const invertLogic = this.metadata['format.comparison-invert'] === 'true';

    const formatComparison = this.metadata['format.comparison'];
    const formatStyle = this.metadata['format.style'];

    if (this.metadata['format.compare'] === 'absolute') {
      if (formatComparison === 'traffic') {
        if (this.value > +this.metadata['absolute.upperbound']) {
          this.icon = this.getIcon(true);
          this.iconColour = invertLogic ? this.badColour : this.goodColour;
        } else if (this.value < +this.metadata['absolute.lowerbound']) {
          this.icon = this.getIcon(false);
          this.iconColour = invertLogic ? this.goodColour : this.badColour;
        } else {
          this.icon = this.getIcon();
          this.iconColour = this.normalColour;
        }
      } else {
        const comparisonValue = +this.metadata['absolute.comparison'];

        if (formatComparison === 'gt') {
          this.icon = this.getIcon(this.value > comparisonValue);
          this.iconColour = this.value > comparisonValue ? this.goodColour : this.badColour;
        } else if (formatComparison === 'ge') {
          this.icon = this.getIcon(this.value >= comparisonValue);
          this.iconColour = this.value >= comparisonValue ? this.goodColour : this.badColour;
        } else if (formatComparison === 'lt') {
          this.icon = this.getIcon(this.value < comparisonValue);
          this.iconColour = this.value < comparisonValue ? this.goodColour : this.badColour;
        } else if (formatComparison === 'le') {
          this.icon = this.getIcon(this.value <= comparisonValue);
          this.iconColour = this.value <= comparisonValue ? this.goodColour : this.badColour;
        }
      }
    }
  }

  private getIcon(good?: boolean): IconDefinition {
    const formatStyle = this.metadata['format.style'];

    if (formatStyle === 'trafficlight') {
      return faCircle;
    }

    if (good === undefined) {
      return faMinus;
    }

    if (formatStyle === 'check') {
      return good ? faCheck : faTimes;
    } else if (formatStyle === 'arrow') {
      return good ? faCaretUp : faCaretDown;
    }
  }
}
