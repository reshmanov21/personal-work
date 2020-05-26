import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelinesComponent } from './timelines.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FiltersService } from 'src/app/services/filters.service';
import { RouterTestingModule } from '@angular/router/testing';
import { ChartService } from 'src/app/services/chart.service';
import { testChartContainers } from 'src/app/test-helpers.spec';
import { AlertComponent } from 'src/app/components/alert/alert.component';

describe('TimelinesComponent', () => {
  let component: TimelinesComponent;
  let fixture: ComponentFixture<TimelinesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TimelinesComponent, AlertComponent],
      providers: [FiltersService, ChartService],
      imports: [HttpClientTestingModule, RouterTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TimelinesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  testChartContainers([
    {
      name: 'rccContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['rccsChart'] = chart),
      setContainer: (container) => (component.rccContainer = container),
    },
    {
      name: 'motivesAContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['motivesAChart'] = chart),
      setContainer: (container) => (component.motivesAContainer = container),
    },
    {
      name: 'motivesBContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['motivesBChart'] = chart),
      setContainer: (container) => (component.motivesBContainer = container),
    },
    {
      name: 'interactionVolumesContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['interactionVolumesChart'] = chart),
      setContainer: (container) => (component.interactionVolumesContainer = container),
    },
  ]);
});
