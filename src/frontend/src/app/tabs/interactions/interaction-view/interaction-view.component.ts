import {
  NgZone,
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Location } from '@angular/common';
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
} from '@fortawesome/free-solid-svg-icons';

import { faCircle } from '@fortawesome/free-regular-svg-icons';

import { AccordionItemComponent } from 'src/app/components/accordion-item/accordion-item.component';
import { ChartService, emptyUserFilters } from 'src/app/services/chart.service';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { S3mediaService } from 'src/app/services/s3media.service';

import * as Peaks from 'peaks.js';
import { FiltersService } from 'src/app/services/filters.service';
import {
  InteractionFormatted,
  InteractionUnformatted,
  formatInteraction,
  OfferFormatted,
  RccFormatted,
  MotiveFormatted,
} from 'src/app/models/interaction';
import { ScrollDispatcher } from '@angular/cdk/overlay';

export enum AccordionPane {
  calls = 'calls',
  transfers = 'transfers',
  rccs = 'rccs',
  motives = 'motives',
  offers = 'offers',
}

type TranscriptTurn = 'Agent' | 'Caller';
type WordType = 'word' | 'punctuation';

export interface Paragraph {
  turn: TranscriptTurn;
  start: number;
  end: number;
  words: TranscriptWord[];
}

export interface TranscriptWord {
  index: number;
  type: WordType;
  start: number;
  end: number;
  word: string;
}

export interface Sequence {
  row_id: number;
  call_recording_timestamp: string;
  agent_name: string;
  call_recording_id: string;
  call_recording_duration_secs: number;
  call_cti_id: string;
}

const columns: string[] = [
  'interaction_type',
  'customer_number',
  'external_id',
  'call_agent_id',
  'agent_name',
  'call_ani',
  'call_recording_timestamp',
  'call_recording_duration_secs',
  'call_dnis',
  'call_recording_id',
  'call_xucid',
  'call_direction',
  'call_metadata_prefix',
  'call_queue',
  'call_releasing_party',
  'call_cti_id',
  'motive',
  'rcc',
  'offers',
  'sentiment',
  'amount',
];

declare var WaveSurfer: any;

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

  accordionPane = AccordionPane;

  private _audioUrl: string;

  private scrollTimeout: NodeJS.Timeout;
  private isScrollingFromTranscript = false;

  private wave: Peaks.PeaksInstance;
  private selectedAccordion: AccordionPane[];
  private destroy$ = new Subject<void>();

  public followTranscript = true;

  public interaction: InteractionFormatted;
  public transcript: Paragraph[];
  public waveformLoaded = false;
  public audioReady = false;

  public transferSequence: Sequence[];
  public callSequence: Sequence[];

  public showExtraInformation = false;

  public sentimentChart = anychart.line().padding(0, 0, 0, 0).xAxis(false).yAxis(false);

  public get audioUrl(): string {
    // if (!this._audioUrl) {
    //   this.media.getMediaUrl('01071caa-698d-4aea-bc1c-dc5e1a1ef3ad.mp3');
    //   // this._audioUrl = 'http://localhost:8080/01071caa-698d-4aea-bc1c-dc5e1a1ef3ad.mp3';
    // }
    return this._audioUrl;
  }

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
    this.sentimentChart.container(v.nativeElement).draw();
  }

  public isAccordionSelected(pane: AccordionPane): boolean {
    return this.selectedAccordion.some((x) => x === pane);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chartService: ChartService,
    private media: S3mediaService,
    private zone: NgZone,
    private filtersService: FiltersService,
    private scroll: ScrollDispatcher
  ) {}

  ngOnInit(): void {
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

    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        switchMap((id) =>
          forkJoin([
            this.chartService
              .getChart<InteractionUnformatted>(
                'interaction',
                undefined,
                of({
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
                }),
                true
              )
              .pipe(
                loadingMap((x) => x[0]),
                loadingTap((interaction) => {
                  this.interaction = formatInteraction(interaction);
                }),
                switchMap((interaction) => {
                  if (!!interaction.data) {
                    return forkJoin([
                      this.media
                        .getMediaUrl(interaction.data.call_recording_id)
                        .pipe(tap((result) => (this._audioUrl = result.url))),
                      this.media.getTranscript(interaction.data.call_recording_id).pipe(
                        tap((links) => {}),
                        loadingMap((x) => {
                          const words = x.transcript.words;
                          const paragraphs: Paragraph[] = [];

                          let currentParagraph: Paragraph;

                          for (let i = 0; i < words.length; i++) {
                            const word = words[i];

                            if (word.m === 'turn') {
                              currentParagraph = {
                                turn: word.w as TranscriptTurn,
                                start: word.s / 1000,
                                end: word.e / 1000,
                                words: [],
                              };

                              paragraphs.push(currentParagraph);
                            } else {
                              const nextWord: TranscriptWord = {
                                index: word.p,
                                type: word.m === 'punc' ? 'punctuation' : 'word',
                                start: word.s / 1000,
                                end: word.e / 1000,
                                word: word.w,
                              };

                              if (i + 1 < words.length && words[i + 1].m === 'punc') {
                                nextWord.word += words[i + 1].w;

                                i += 1;
                              }

                              currentParagraph.words.push(nextWord);
                            }
                          }

                          this.transcript = paragraphs;

                          const mappedSentiment = this.interaction.sentiment.map((s) => {
                            return [paragraphs[s[0]]?.start || x.length / 1000, s[1]];
                          });

                          this.sentimentChart
                            .line(mappedSentiment)
                            .normal()
                            .stroke('2 #9ae6b4')
                            .negativeStroke('2 #feb2b2');

                          this.sentimentChart.xScale(anychart.scales.linear());
                          (this.sentimentChart.xScale() as anychart.scales.Linear)
                            .minimum(0)
                            .maximum(x.length / 1000);

                          return x.mediaId;
                        })
                      ),
                    ]);
                  } else {
                    return of({ loading: true });
                  }
                }),
                takeUntil(this.destroy$)
              ),
            this.chartService
              .getChart<Sequence>(
                'transfer_sequence',
                undefined,
                of({
                  chart_config: [],
                  user_filters: this.emptyFiltersForId(id),
                }),
                true
              )
              .pipe(
                loadingMap((x) => (Array.isArray(x) ? x : [])),
                loadingTap((transfer) => (this.transferSequence = transfer)),
                takeUntil(this.destroy$)
              ),
            this.chartService
              .getChart<Sequence>(
                'call_sequence',
                undefined,
                of({
                  chart_config: [],
                  user_filters: this.emptyFiltersForId(id),
                }),
                true
              )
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
      .subscribe((pane) => (this.selectedAccordion = (pane as unknown) as AccordionPane[]));
  }

  ngAfterViewInit(): void {
    const audioContext = new AudioContext();

    const options: Peaks.PeaksOptions = {
      containers: {
        overview: this.waveformElement.nativeElement,
      },
      mediaElement: this.audioElement.nativeElement,
      webAudio: {
        audioContext,
        multiChannel: true,
      },
    } as any;

    let lastParagraphIndex: number | undefined;

    fromEvent(this.audioElement.nativeElement, 'loadeddata')
      .pipe(
        filter(() => this.audioElement.nativeElement.readyState >= 1),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.audioReady = true;
      });

    this.wave = Peaks.init(options, () => {
      // This callback looses scope
      // need deletage to the angular zone to set that it's loaded
      this.zone.run(() => {
        this.waveformLoaded = true;
      });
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
    this.wave.destroy();

    this.destroy$.next();
    this.destroy$.complete();
  }

  public accordionSelected(
    selectedPanes: AccordionItemComponent[],
    calls: AccordionItemComponent,
    transfers: AccordionItemComponent,
    motives: AccordionItemComponent,
    rccs: AccordionItemComponent,
    offers: AccordionItemComponent
  ): void {
    const result: AccordionPane[] = [];

    selectedPanes.forEach((pane) => {
      if (pane === calls) {
        result.push(AccordionPane.calls);
      } else if (pane === transfers) {
        result.push(AccordionPane.transfers);
      } else if (pane === motives) {
        result.push(AccordionPane.motives);
      } else if (pane === rccs) {
        result.push(AccordionPane.rccs);
      } else if (pane === offers) {
        result.push(AccordionPane.offers);
      }
    });

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pane: result },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  public setTime(seconds: number): void {
    console.log(this.audioElement.nativeElement.currentTime, seconds);

    this.audioElement.nativeElement.currentTime = seconds;
    this.audioElement.nativeElement.play();
  }

  public play(): void {
    this.wave.player.play();
  }

  public pause(): void {
    this.wave.player.pause();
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

  public selectMotiveA(motive: MotiveFormatted) {
    // TODO: Select offer
  }

  public selectMotiveB(motive: MotiveFormatted) {
    // TODO: Select offer
  }

  public selectRcc(rcc: RccFormatted) {
    this.filtersService.rccs.find((x) => x.key === rcc.rcc_name).selected = true;
    this.filtersService.refreshFilters();
  }

  public selectOffer(offer: OfferFormatted) {
    // TODO: Select offer
  }

  public selectTurn(turn?: number) {
    if (turn > 0) {
      this.setTime(this.transcript[turn - 1].start);
    }
  }

  private emptyFiltersForId(id: string) {
    const emptyConfig = emptyUserFilters;
    emptyConfig.find((x) => x.filter_name === 'call_recording_id').filter_value = id;

    return emptyConfig;
  }
}
