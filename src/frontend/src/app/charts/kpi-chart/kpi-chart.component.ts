import { Component } from '@angular/core';
import { Chart, ChartSize, ChartMetadata } from 'src/app/models/chart';
import {
  faCaretUp,
  faCaretDown,
  faCheck,
  faTimes,
  faCircle,
  faMinus,
  IconDefinition,
} from '@fortawesome/free-solid-svg-icons';

export interface IconStyle {
  id: string;
  name: string;
  exampleIcon: IconDefinition;
}

export const KpiTypeKey = 'kpi';

export interface KpiDataPoint {
  id: string;
  value: number;
}

@Component({
  selector: 'app-kpi-chart',
  template: `
    <div *ngIf="value" class="flex items-center">
      <fa-icon [icon]="icon" [class]="'text-2xl ' + iconColour"></fa-icon>
      <p class="ml-4 text-4xl">
        <span [class]="'font-semibold ' + iconColour">{{ value }}</span>
        <small *ngIf="valueDisplay" class="ml-2 text-base">{{ valueDisplay }}</small>
      </p>
    </div>
    <p *ngIf="id" class="mt-1 whitespace-no-wrap text-lg">
      {{ id }}
    </p>
  `,
  styles: [],
})
export class KpiChartComponent implements Chart<KpiDataPoint> {
  public static readonly IconStyleMetadataKey = 'format.style';
  public static readonly CompareMetadataKey = 'format.compare';
  public static readonly IconStyles: IconStyle[] = [
    {
      id: 'arrow',
      name: 'Arrow',
      exampleIcon: faCaretUp,
    },
    { id: 'check', name: 'Check', exampleIcon: faCheck },
    { id: 'trafficlight', name: 'Traffic Light', exampleIcon: faCircle },
  ];

  private metadata: ChartMetadata;

  public goodColour = 'text-green-500';
  public badColour = 'text-red-500';
  public normalColour = 'text-gray-600';

  public id: string;
  public value: number;
  public valueDisplay: string;

  public icon: IconDefinition;
  public iconColour = '';

  availableSizes: ChartSize[];

  updateSize(_size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    this.metadata = metadata;
    this.valueDisplay = metadata['display.value'];

    this.refreshIcons();
  }

  updateData(data: KpiDataPoint[]): void {
    this.id = data[0].id;
    this.value = data[0].value;

    this.refreshIcons();
  }

  private refreshIcons(): void {
    if (this.metadata[KpiChartComponent.CompareMetadataKey] === 'absolute') {
      const formatComparison = this.metadata['format.comparison'];

      if (formatComparison === 'traffic') {
        const invertLogic = this.metadata['format.comparison-invert'] === 'true';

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
    const formatStyle = this.metadata[KpiChartComponent.IconStyleMetadataKey];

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
