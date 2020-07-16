import { Component, OnDestroy, OnInit } from '@angular/core';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { FiltersService } from 'src/app/services/filters.service';
import { loadingTap } from 'src/app/map-with-loading';

import { QueuesFilterComponent } from 'src/app/components/filters/queues-filter/queues-filter.component';
import { BusinessLinesFilterComponent } from 'src/app/components/filters/business-lines-filter/business-lines-filter.component';
import { DaysOfTheWeekFilterComponent } from 'src/app/components/filters/days-of-the-week-filter/days-of-the-week-filter.component';
import { DurationFilterComponent } from 'src/app/components/filters/duration-filter/duration-filter.component';
import { GroupsFilterComponent } from 'src/app/components/filters/groups-filter/groups-filter.component';
import { SupervisorsFilterComponent } from 'src/app/components/filters/supervisors-filter/supervisors-filter.component';
import { AgentsFilterComponent } from 'src/app/components/filters/agents-filter/agents-filter.component';
import { MarketsFilterComponent } from 'src/app/components/filters/markets-filter/markets-filter.component';
import { RegionsFilterComponent } from 'src/app/components/filters/regions-filter/regions-filter.component';
import { SitesFilterComponent } from 'src/app/components/filters/sites-filter/sites-filter.component';
import { StatesFilterComponent } from 'src/app/components/filters/states-filter/states-filter.component';
import { RccsFilterComponent } from 'src/app/components/filters/rccs-filter/rccs-filter.component';
import { MotivesFilterComponent } from 'src/app/components/filters/motives-filter/motives-filter.component';
import { SentimentFilterComponent } from 'src/app/components/filters/sentiment-filter/sentiment-filter.component';
import { TransfersFilterComponent } from 'src/app/components/filters/transfers-filter/transfers-filter.component';
import { DirectionsFilterComponent } from 'src/app/components/filters/directions-filter/directions-filter.component';
import { TypesFilterComponent } from 'src/app/components/filters/types-filter/types-filter.component';
import { CustomerNumbersFilterComponent } from 'src/app/components/filters/customer-numbers-filter/customer-numbers-filter.component';
import { CallAniFilterComponent } from 'src/app/components/filters/call-ani-filter/call-ani-filter.component';
import { CallDnisFilterComponent } from 'src/app/components/filters/call-dnis-filter/call-dnis-filter.component';
import { CallCtiIdFilterComponent } from 'src/app/components/filters/call-cti-id-filter/call-cti-id-filter.component';
import { CallXucIdFilterComponent } from 'src/app/components/filters/call-xuc-id-filter/call-xuc-id-filter.component';

import { faPlus, faTimes, faEraser, faUser } from '@fortawesome/free-solid-svg-icons';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallRecordingIdFilterComponent } from 'src/app/components/filters/call-recording-id-filter/call-recording-id-filter.component';
import { AuthService } from 'src/app/services/auth.service';
import { AppConfigService } from 'src/app/services/app-config.service';

interface FilterMenuItem {
  seperator?: true;
  label?: string;
  new?: () => void;
  visible?: () => boolean;
  check?: () => boolean;
}

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styles: [],
})
export class FiltersComponent implements OnInit, OnDestroy {
  faPlus = faPlus;
  faTimes = faTimes;
  faEraser = faEraser;
  faUser = faUser;

  private destroy$ = new Subject<void>();

  public filterMenu: FilterMenuItem[] = [
    {
      label: 'Queues',
      new: () => this.createFilter(QueuesFilterComponent),
      visible: () => this.filterVisible(QueuesFilterComponent),
      check: () => this.filtersService.queues.some((x) => x.selected),
    },
    {
      label: 'Business Lines',
      new: () => this.createFilter(BusinessLinesFilterComponent),
      visible: () => this.filterVisible(BusinessLinesFilterComponent),
      check: () => this.filtersService.businessLines.some((x) => x.selected),
    },
    { seperator: true },
    {
      label: 'Days of the week',
      new: () => this.createFilter(DaysOfTheWeekFilterComponent),
      visible: () => this.filterVisible(DaysOfTheWeekFilterComponent),
      check: () => this.filtersService.daysOfTheWeek.some((x) => x.selected),
    },
    {
      label: 'Duration',
      new: () => this.createFilter(DurationFilterComponent),
      visible: () => this.filterVisible(DurationFilterComponent),
      check: () => !!this.filtersService.durationFrom || !!this.filtersService.durationTo,
    },
    { seperator: true },
    {
      label: 'Groups',
      new: () => this.createFilter(GroupsFilterComponent),
      visible: () => this.filterVisible(GroupsFilterComponent),
      check: () => this.filtersService.groups.some((x) => x.selected),
    },
    {
      label: 'Supervisors',
      new: () => this.createFilter(SupervisorsFilterComponent),
      visible: () => this.filterVisible(SupervisorsFilterComponent),
      check: () => this.filtersService.supervisors.some((x) => x.selected),
    },
    {
      label: 'Agents',
      new: () => this.createFilter(AgentsFilterComponent),
      visible: () => this.filterVisible(AgentsFilterComponent),
      check: () => this.filtersService.agents.some((x) => x.selected),
    },
    { seperator: true },
    {
      label: 'Markets',
      new: () => this.createFilter(MarketsFilterComponent),
      visible: () => this.filterVisible(MarketsFilterComponent),
      check: () => this.filtersService.markets.some((x) => x.selected),
    },
    {
      label: 'Regions',
      new: () => this.createFilter(RegionsFilterComponent),
      visible: () => this.filterVisible(RegionsFilterComponent),
      check: () => this.filtersService.regions.some((x) => x.selected),
    },
    {
      label: 'Sites',
      new: () => this.createFilter(SitesFilterComponent),
      visible: () => this.filterVisible(SitesFilterComponent),
      check: () => this.filtersService.sites.some((x) => x.selected),
    },
    {
      label: 'States',
      new: () => this.createFilter(StatesFilterComponent),
      visible: () => this.filterVisible(StatesFilterComponent),
      check: () => this.filtersService.states.some((x) => x.selected),
    },
    { seperator: true },
    {
      label: 'RCCs',
      new: () => this.createFilter(RccsFilterComponent),
      visible: () => this.filterVisible(RccsFilterComponent),
      check: () =>
        this.filtersService.rccs.some((x) => x.selected) ||
        !!this.filtersService.rccHit ||
        !!this.filtersService.rccPresent ||
        !!this.filtersService.rccRequired,
    },
    {
      label: 'Motives',
      new: () => this.createFilter(MotivesFilterComponent),
      visible: () => this.filterVisible(MotivesFilterComponent),
      check: () =>
        this.filtersService.motivesA.some((x) => x.selected) ||
        this.filtersService.motivesB.some((x) => x.selected),
    },
    { seperator: true },
    {
      label: 'Sentiment',
      new: () => this.createFilter(SentimentFilterComponent),
      visible: () => this.filterVisible(SentimentFilterComponent),
      check: () => !!this.filtersService.sentimentFrom || !!this.filtersService.sentimentTo,
    },
    {
      label: 'Transfers',
      new: () => this.createFilter(TransfersFilterComponent),
      visible: () => this.filterVisible(TransfersFilterComponent),
      check: () => !!this.filtersService.transferCountFrom || !!this.filtersService.transferCountTo,
    },
    { seperator: true },
    {
      label: 'Direction',
      new: () => this.createFilter(DirectionsFilterComponent),
      visible: () => this.filterVisible(DirectionsFilterComponent),
      check: () => this.filtersService.directions.some((x) => x.selected),
    },
    {
      label: 'Types',
      new: () => this.createFilter(TypesFilterComponent),
      visible: () => this.filterVisible(TypesFilterComponent),
      check: () => this.filtersService.types.some((x) => x.selected),
    },
    { seperator: true },
    {
      label: 'Customer Number',
      new: () => this.createFilter(CustomerNumbersFilterComponent),
      visible: () => this.filterVisible(CustomerNumbersFilterComponent),
      check: () => this.filtersService.customerNumbers.length > 0,
    },
    {
      label: 'Call ANI',
      new: () => this.createFilter(CallAniFilterComponent),
      visible: () => this.filterVisible(CallAniFilterComponent),
      check: () => this.filtersService.callAnis.length > 0,
    },
    {
      label: 'Call DNIS',
      new: () => this.createFilter(CallDnisFilterComponent),
      visible: () => this.filterVisible(CallDnisFilterComponent),
      check: () => this.filtersService.callDnis.length > 0,
    },
    {
      label: 'Call CTI ID',
      new: () => this.createFilter(CallCtiIdFilterComponent),
      visible: () => this.filterVisible(CallCtiIdFilterComponent),
      check: () => this.filtersService.callCtiIds.length > 0,
    },
    {
      label: 'Call XUCID',
      new: () => this.createFilter(CallXucIdFilterComponent),
      visible: () => this.filterVisible(CallXucIdFilterComponent),
      check: () => this.filtersService.callXucIds.length > 0,
    },
    {
      label: 'Call Recording ID',
      new: () => this.createFilter(CallRecordingIdFilterComponent),
      visible: () => this.filterVisible(CallRecordingIdFilterComponent),
      check: () => this.filtersService.callRecordingIds.length > 0,
    },
  ];

  public get userAccountLink(): string {
    return (
      this.config.config.iam_endpoint +
      `/account?referrer=${this.config.config.client_id}&referrer_uri=${encodeURIComponent(
        location.href
      )}`
    );
  }

  public get userManageLink(): string {
    return this.config.config.iam_endpoint.replace('realms', 'admin') + '/console';
  }

  public filters: ComponentPortal<any>[] = [];

  constructor(
    private config: AppConfigService,
    public filtersService: FiltersService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.filtersService
      .getFilterChanges()
      .pipe(
        loadingTap(() => {
          this.filterMenu
            .filter((x) => !x.seperator)
            .forEach((filter: FilterMenuItem) => {
              if (!filter.visible() && filter.check()) {
                filter.new();
              }
            });
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public createFilter(component: ComponentType<any>): void {
    const portal = new ComponentPortal(component);
    this.filters.push(portal);
  }

  public filterVisible(component: ComponentType<any>): boolean {
    return this.filters.some((x) => x.component === component);
  }

  public removeFilter(portal: ComponentPortal<any>): void {
    const index = this.filters.indexOf(portal);
    this.filters.splice(index, 1);
  }

  public clearFilters(): void {
    this.filtersService.clearFilters();
    this.filters = [];
  }
}
