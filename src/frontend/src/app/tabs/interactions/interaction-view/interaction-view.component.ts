import {
  NgZone,
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnInit,
  OnDestroy,
  ViewChildren,
  QueryList,
} from '@angular/core';

import { Router, ActivatedRoute } from '@angular/router';
import { switchMap, map, takeUntil, filter, tap } from 'rxjs/operators';
import { forkJoin, of, Subject, fromEvent } from 'rxjs';

import {
  faHeadset,
  faComment,
  faPlay,
  faPause,
  faUndo,
  faVolumeMute,
  faVolumeUp,
  faCircle as faCircleSolid,
  faChevronUp,
  faChevronDown,
  faCheck,
  faTimes,
  faArrowLeft,
  faAngleLeft,
  faStarOfLife,
} from '@fortawesome/free-solid-svg-icons';

import { faCircle } from '@fortawesome/free-regular-svg-icons';

import { AccordionItemComponent } from 'src/app/components/accordion-item/accordion-item.component';
import { ChartService } from 'src/app/services/chart.service';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { S3mediaService } from 'src/app/services/s3media.service';

import {
  FiltersService,
  FilterNameValue,
  getEmptyUserFilters,
} from 'src/app/services/filters.service';
import {
  InteractionFormatted,
  InteractionUnformatted,
  formatInteraction,
  OfferFormatted,
  RccFormatted,
  MotiveFormatted,
} from 'src/app/models/interaction';
import { ScrollDispatcher } from '@angular/cdk/overlay';
import { Paragraph, ChatParagraph } from 'src/app/models/transcript';

import { init, PeaksInstance, PeaksOptions } from 'peaks.js';
import { DateFnsConfigurationService } from 'ngx-date-fns';
import { FilterNames, DataDictionaryService } from 'src/app/services/data-dictionary.service';

export enum AccordionPane {
  calls = 'calls',
  transfers = 'transfers',
  rccs = 'rccs',
  motives = 'motives',
  offers = 'offers',
  amounts = 'amounts',
  orders = 'orders',
}

export interface Sequence {
  row_id: number;
  call_recording_timestamp: string;
  agent_name: string;
  call_recording_id: string;
  call_recording_duration_secs: number;
  call_cti_id: string;
  call_queue: string;
}

const columns: string[] = [
  FilterNames.interaction_type,
  FilterNames.customer_number,
  FilterNames.external_id,
  FilterNames.call_agent_id,
  FilterNames.agent_name,
  FilterNames.call_ani,
  FilterNames.call_recording_timestamp,
  FilterNames.call_recording_duration_secs,
  FilterNames.call_dnis,
  FilterNames.call_recording_id,
  FilterNames.call_xucid,
  FilterNames.call_direction,
  FilterNames.call_metadata_prefix,
  FilterNames.call_queue,
  FilterNames.call_releasing_party,
  FilterNames.call_cti_id,
  FilterNames.motive,
  FilterNames.rcc,
  FilterNames.offers,
  FilterNames.sentiment,
  FilterNames.amount,
  FilterNames.call_order,
];

@Component({
  selector: 'app-interaction-view',
  templateUrl: './interaction-view.component.html',
  styleUrls: ['./interaction-view.component.scss'],
})
export class InteractionViewComponent implements OnInit, AfterViewInit, OnDestroy {
  faCircle = faCircle;
  faHeadset = faHeadset;
  faComment = faComment;
  faPlay = faPlay;
  faPause = faPause;
  faUndo = faUndo;
  faVolumeMute = faVolumeMute;
  faVolumeUp = faVolumeUp;
  faCircleSolid = faCircleSolid;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;
  faCheck = faCheck;
  faTimes = faTimes;
  faArrowLeft = faArrowLeft;
  faAngleLeft = faAngleLeft;
  faStarOfLife = faStarOfLife;

  FilterNames = FilterNames;
  AccordionPane = AccordionPane;

  private scrollTimeout: number;
  private isScrollingFromTranscript = false;

  private wave: PeaksInstance;
  private readonly destroy$ = new Subject<void>();

  public isChat = false;

  public interactionPage: number;

  public followTranscript = true;

  public interaction: InteractionFormatted;
  public transcript: Paragraph[];
  public chatTranscript: ChatParagraph[];
  public waveformLoaded = false;
  public audioReady = false;

  public transferSequence: Sequence[];
  public callSequence: Sequence[];

  public showExtraInformation = false;

  public selectedAccordions: { [key: string]: boolean } = {};

  public sentimentChart = anychart.line().padding(0, 0, 0, 0).xAxis(false).yAxis(false);

  public audioUrls: string[];

  public dateFnsOptions = { locale: this.dateFnsConfig.locale() };

  public get currentTimeSeconds(): number {
    return this.audioElement?.nativeElement?.currentTime;
  }

  public get durationSeconds(): number {
    return this.audioElement?.nativeElement?.duration;
  }

  public get isPaused(): boolean {
    return this.audioElement?.nativeElement?.paused ?? true;
  }

  public get muted(): boolean {
    return this.audioElement?.nativeElement?.volume <= 0 ?? false;
  }

  public set muted(v: boolean) {
    if (this.muted) {
      this.audioElement.nativeElement.volume = 1;
    } else {
      this.audioElement.nativeElement.volume = 0;
    }
  }

  @ViewChild('audioElement')
  audioElement: ElementRef<HTMLAudioElement>;

  @ViewChild('waveform')
  waveformElement: ElementRef<HTMLDivElement>;

  @ViewChild('sentiment')
  set sentimentElement(v: ElementRef<HTMLElement>) {
    if (v) {
      this.sentimentChart.container(v.nativeElement).draw();
    }
  }

  @ViewChildren(AccordionItemComponent)
  accordianItems: QueryList<AccordionItemComponent>;

  constructor(
    public dictionary: DataDictionaryService,
    private route: ActivatedRoute,
    private router: Router,
    private chartService: ChartService,
    private media: S3mediaService,
    private zone: NgZone,
    private filtersService: FiltersService,
    private scroll: ScrollDispatcher,
    private dateFnsConfig: DateFnsConfigurationService
  ) {}

  ngOnInit(): void {
    this.sentimentChart.credits().enabled(false);

    this.scroll
      .scrolled()
      .pipe(
        filter(() =>
          this.zone.run(() => {
            // Ensure that when scrolling started, we don't turn off
            // transcript follow while the browser scrolls to the element!
            if (this.isScrollingFromTranscript) {
              clearTimeout(this.scrollTimeout);
              this.scrollTimeout = setTimeout(() => {
                this.isScrollingFromTranscript = false;
              }, 350);

              return false;
            }

            return true;
          })
        ),
        filter(() => this.followTranscript && !this.isPaused),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.followTranscript = false;
      });

    this.route.queryParamMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (params) => (this.interactionPage = params.has('page') ? +params.get('page') : undefined)
      );

    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        switchMap((id) =>
          forkJoin([
            this.chartService
              .getChartBasic<InteractionUnformatted>('interaction', undefined, {
                chart_config: [
                  {
                    config_item: 'attribute_list',
                    config_value: columns,
                  },
                  {
                    config_item: 'function_list',
                    config_value: columns,
                  },
                ],
                user_filters: this.emptyFiltersForId(id),
              })
              .pipe(
                loadingMap((x) => x[0]),
                loadingTap((interaction) => {
                  this.interaction = formatInteraction(interaction);
                  this.isChat = interaction.interaction_type === 'Chat';
                }),
                switchMap((interaction) => {
                  // loading + no errors wrapper check
                  if (!!interaction.data) {
                    if (this.isChat) {
                      return this.media
                        .getChatTranscript(interaction.data.call_recording_id)
                        .pipe(tap((transcript) => (this.chatTranscript = transcript)));
                    } else {
                      return this.media.getMediaUrls(interaction.data.call_recording_id).pipe(
                        tap((urls) => {
                          this.audioUrls = urls.audioUrl;

                          const options: PeaksOptions = {
                            containers: {
                              overview: this.waveformElement.nativeElement,
                            },
                            mediaElement: this.audioElement.nativeElement,
                            dataUri: {
                              arraybuffer: urls.datUrl,
                            },
                          };

                          this.wave = init(options, () => {
                            // This callback loses scope
                            // need deletage to the angular zone to set that it's loaded
                            this.zone.run(() => {
                              this.waveformLoaded = true;
                            });
                          });
                        }),
                        switchMap((urls) =>
                          this.media.getTranscript(urls.transcriptUrl).pipe(
                            tap((result) => {
                              this.transcript = result.paragraphs;

                              const mappedSentiment = this.interaction.sentiment.map((s) => {
                                return [
                                  result.paragraphs[s[0]]?.start || result.transcript.length / 1000,
                                  s[1],
                                ];
                              });

                              this.sentimentChart
                                .line(mappedSentiment)
                                .normal()
                                .stroke('2 #9ae6b4')
                                .negativeStroke('2 #feb2b2');

                              this.sentimentChart.xScale(anychart.scales.linear());
                              (this.sentimentChart.xScale() as anychart.scales.Linear)
                                .minimum(0)
                                .maximum(result.transcript.length / 1000);
                            })
                          )
                        )
                      );
                    }
                  } else {
                    return of({ loading: true });
                  }
                }),
                takeUntil(this.destroy$)
              ),
            this.chartService
              .getChartBasic<Sequence>('transfer_sequence', undefined, {
                chart_config: [],
                user_filters: this.emptyFiltersForId(id),
              })
              .pipe(
                loadingMap((x) => (Array.isArray(x) ? x : [])),
                loadingTap((transfer) => (this.transferSequence = transfer)),
                takeUntil(this.destroy$)
              ),
            this.chartService
              .getChartBasic<Sequence>('call_sequence', undefined, {
                chart_config: [],
                user_filters: this.emptyFiltersForId(id),
              })
              .pipe(
                loadingMap((x) => (Array.isArray(x) ? x : [])),
                loadingTap((call) => (this.callSequence = call)),
                takeUntil(this.destroy$)
              ),
          ])
        ),
        takeUntil(this.destroy$)
      )
      .subscribe();

    this.route.queryParamMap
      .pipe(
        map((q) => q.getAll('pane')),
        takeUntil(this.destroy$)
      )
      .subscribe((pane) => pane.forEach((p) => (this.selectedAccordions[p] = true)));
  }

  ngAfterViewInit(): void {
    let lastParagraphIndex: number | undefined;

    fromEvent(this.audioElement.nativeElement, 'loadeddata')
      .pipe(
        filter(() => this.audioElement.nativeElement.readyState >= 1),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.audioReady = true;
      });

    fromEvent(this.audioElement.nativeElement, 'timeupdate')
      .pipe(
        filter(() => !!this.transcript),
        filter(() => this.followTranscript),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        const seconds = this.audioElement.nativeElement.currentTime;
        const index = this.transcript.findIndex((x) => seconds >= x.start && seconds < x.end);

        if (index >= 0 && index !== lastParagraphIndex) {
          lastParagraphIndex = index;

          document
            .getElementById('paragraphTurn_' + index)
            .scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

          this.isScrollingFromTranscript = true;
        }
      });
  }

  ngOnDestroy(): void {
    this.sentimentChart.dispose();
    this.sentimentChart = undefined;

    this.wave?.destroy();

    this.destroy$.next();
    this.destroy$.complete();
  }

  public accordionSelected(selectedPanes: AccordionItemComponent[]): void {
    const result: string[] = selectedPanes.map((x) => x.name);

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pane: result },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  public setTime(seconds: number): void {
    this.audioElement.nativeElement.currentTime = seconds;
    this.audioElement.nativeElement.play();
  }

  public play(): void {
    this.audioElement.nativeElement.play();
  }

  public pause(): void {
    this.audioElement.nativeElement.pause();
  }

  public restart(): void {
    if (this.followTranscript) {
      document
        .getElementById('paragraphTurn_0')
        .scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

      this.isScrollingFromTranscript = true;
    }

    this.audioElement.nativeElement.currentTime = 0;
  }

  public selectMotiveA(motive: MotiveFormatted): void {
    this.filtersService.setFilter(FilterNames.call_motive_a, motive.motive_a);
    this.filtersService.updateFilters();
  }

  public selectMotiveB(motive: MotiveFormatted): void {
    this.filtersService.setFilter(FilterNames.call_motive_b, motive.motive_b);
    this.filtersService.updateFilters();
  }

  public selectRcc(rcc: RccFormatted): void {
    this.filtersService.filters[FilterNames.rcc_name][rcc.rcc_name].selected = true;
    this.filtersService.updateFilters();
  }

  public selectOffer(offer: OfferFormatted): void {
    this.filtersService.setFilter(FilterNames.speed, offer.offer_speed);
    this.filtersService.updateFilters();
  }

  public selectQueue(queue: string): void {
    this.filtersService.setFilter(FilterNames.call_queue, queue);
    this.filtersService.updateFilters();
  }

  public selectTurn(turn?: number): void {
    if (turn > 0) {
      this.setTime(this.transcript[turn - 1].start);
    }
  }

  private emptyFiltersForId(id: string): FilterNameValue[] {
    const emptyConfig = getEmptyUserFilters();
    emptyConfig.find((x) => x.filter_name === 'call_recording_id').filter_value = id;

    return emptyConfig;
  }
}
