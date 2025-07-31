import {
  NgZone,
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Inject, 
  ViewEncapsulation
} from '@angular/core';

import { Router, ActivatedRoute } from '@angular/router';
import {switchMap, takeUntil, takeWhile, filter, tap, catchError, take} from 'rxjs/operators';
import {of, Subject, fromEvent, zip, interval, Subscription, Observable} from 'rxjs';

import { SnackbarService } from 'src/app/services/snackbar.service';
import { DialogComponent } from 'src/app/components/dialog/dialog.component';
import * as data from '../../../../assets/sample.json';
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
  faFileAudio,
  faFileVideo,
  faFileDownload
} from '@fortawesome/free-solid-svg-icons';

import { faCircle } from '@fortawesome/free-regular-svg-icons';

import { AccordionItemComponent } from 'src/app/components/accordion-item/accordion-item.component';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { S3mediaService } from 'src/app/services/s3media.service';
import { AuthService } from 'src/app/services/auth.service';

import {
  Escalation,
  KnownChartData,
  KnownChartDataType,
  Motive,
  Offer,
  Ple_Rating,
  Profanity,
  Rating,
  Rcc,
  Compliance,
} from "src/app/models/interaction";
import { ScrollDispatcher } from '@angular/cdk/overlay';
import { Turn } from 'src/app/models/transcript';

import * as Peaks from 'src/vendor/peaks.js-2.0.2/peaks';

import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';
import { UserSettingsService } from 'src/app/services/user-settings.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DownloadFileService } from 'src/app/services/download-file.service';
import {
  ChartExportBottomSheetInjectionData,
  ChartExportComponent,
} from 'src/app/components/chart-export/chart-export.component';

import { ImageViewerComponent } from 'src/app/components/image-viewer/image-viewer.component';
import {
  MatDialog,
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';

import { NgForm } from '@angular/forms';
import { TransferDetail } from '../../../models/interaction';

export interface Sequence {
  row_id: number;
  call_recording_timestamp: string;
  agent_name: string;
  call_recording_id: string;
  call_recording_duration_secs: number;
  call_cti_id: string;
  call_queue: string;
}

@Component({
  selector: 'app-interaction-view',
  templateUrl: './interaction-view.component.html',
  styleUrls: ['./interaction-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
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
  faFileAudio = faFileAudio;
  faFileVideo = faFileVideo;
  faFileDownload = faFileDownload;
  public isAgent = false;
  public transferDetails: TransferDetail[] = [];

  FilterNames = FilterNames;

  public queryParams;

  private scrollTimeout: number;
  private isScrollingFromTranscript = false;

  private wave: Peaks.PeaksInstance;
  private readonly destroy$ = new Subject<void>();

  public isChat = false;
  public followTranscript = true;

  public interaction: KnownChartData;
  public interactionDetails: KnownChartDataType;
  public turns: Turn[];
  public chatTurns: Turn[];
  public waveformLoaded = false;
  public audioReady = false;
  public errorTranscript = false;
  public errorAudio = false;
  public autoFail = false;

  public transferSequence: Sequence[];
  public callSequence: Sequence[];

  public showExtraInformation = false;

  public transcribeButton = true;
  public channelOneTitle = 'Channel 1';
  public channelTwoTitle = 'Channel 2';
  public start_queue = [];
  public end_queue = [];
  
  public complianceData: any[];
  public complianceDetails: {};
  public personDetectedCompliance: {};
  public deviceDetectedCompliance: {};
  public agentMail = "";

  public currentTab = "Details";
  public selectedIndex: number = 0;

  public globalObject = Object;

  // Check if the value is an valid object
    isObjectValid(value: any): boolean {
      return (
        typeof value === 'object' &&
        value !== null &&
        value?.Timestamp != null
      );
    }

    isObject(value: any): boolean {
      return typeof value === 'object';
    }

    // Check if the value is an empty array
    isArrayEmpty(value: any): boolean {
      return Array.isArray(value) && value.length === 0;
    }

  public get selectedAccordions(): { [key: string]: boolean } {
    if (!this.settings.settings.default.interaction_view_panes) {
      this.settings.settings.default.interaction_view_panes = {};
    }

    return this.settings.settings.default.interaction_view_panes;
  }

  public audioUrls: string[];

  public screenUrls: string[];

  public transcriptUrl: string;

  title = 'QA-form';

  public questionScore : any;
  public selectedValue : string;
  public calculated_score : any;
  public section_score : any;
  public total = 100;

  public complianceDataMapping = {
    "image_file": "Image URL",
    "timestamp": "Timestamp",
    "reason": "Compliance Missed",
    "confidence": "Model Confidence",
    "model_name": "Model Name"
  }
  public editFlag = false;
  public enableAccept = true;
  public agent_approval_status : any;
  public is_autofail = false;

  public qa_form_json : any;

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
    if (this.audioElement?.nativeElement?.volume) {
      return this.audioElement?.nativeElement?.volume <= 0;
    }
    return false;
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

  @ViewChild('videoElement')
  videoElement: ElementRef<HTMLVideoElement>;

  @ViewChild('waveform')
  waveformElement: ElementRef<HTMLDivElement>;

  /* @ViewChild('sentiment')
  set sentimentElement(v: ElementRef<HTMLElement>) {
    if (v) {
      this.sentimentChart.container(v.nativeElement).draw();
    }
  } */

  // @HostListener('document:keypress', ['$event'])
  // handleKeyboardEvent(event: KeyboardEvent) {
  //   if(event.key == " "){
  //     event.preventDefault();
  //     if(this.audioElement?.nativeElement?.paused == true){
  //       this.play();
  //     } else {
  //       this.pause();
  //     }
  //   }
  // }

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    public readonly settings: UserSettingsService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly media: S3mediaService,
    private readonly zone: NgZone,
    private readonly scroll: ScrollDispatcher,
    private readonly bottomSheet: MatBottomSheet,
    private readonly cd: ChangeDetectorRef,
    private readonly downloadFileService: DownloadFileService,
    public auth: AuthService,
    public dialog: MatDialog,
    public snackbarService: SnackbarService,
  ) {}

  data1 : any = data;
  ngOnInit(): void {
    //this.sentimentChart.credits().enabled(false);
    this.isAgent = this.auth.isAgent;

    this.route.queryParamMap.subscribe((params) => {
      this.queryParams = { clientid: params.get('clientid'), accountid: params.get('accountid') };
    });

    this.route.paramMap
      .pipe(
        tap((params) => {
          this.loadId(params.get('id'));
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();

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
        this.cd.markForCheck();
      });

      this.route.paramMap
      .pipe(
        tap((params) => {
          this.getComplianceData(params.get('id'));
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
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
        this.cd.markForCheck();
      });

    fromEvent(this.audioElement.nativeElement, 'timeupdate')
      .pipe(
        tap(() => this.cd.markForCheck()),
        filter(() => !!this.turns),
        filter(() => this.followTranscript),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        const seconds = this.audioElement.nativeElement.currentTime;
        const index = this.turns.findIndex((x) => seconds >= x.start_time && seconds < x.end_time);

        if (index >= 0 && index !== lastParagraphIndex) {
          lastParagraphIndex = index;

          document
            .getElementById('turn_' + index)
            .scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

          this.isScrollingFromTranscript = true;
        }

        this.cd.markForCheck();
      });   
  }

  ngOnDestroy(): void {
    //this.sentimentChart.dispose();
    //this.sentimentChart = undefined;

    this.wave?.destroy();

    this.destroy$.next();
    this.destroy$.complete();

    if(this.filterSystem.clientConfig.CI_ENABLE_QA_FORM) {
      this.stopStopwatch();
    }
  }

  public loadId(id: string): void {
    var hold_periods = [];
    var segments_array = [];
    zip(
      this.filterSystem
        .getChart('interaction', undefined, {
          user_filters: [{ filter_name: FilterNames.call_recording_id, filter_value: id }],
        })
        .pipe(
          //  tap((e)=>{
          //   console.log("interaction",e);
          // console.log("aliasOf",this.filterSystem.aliasOf);
          // console.log("singularAliasOf",this.filterSystem.singularAliasOf);}),
          loadingMap((x) => x[0]),
          loadingTap((interaction) => {
            this.interaction = interaction;
            this.interactionDetails = {};
            var sec;
            if(this.isAgent && (this.interaction['data_worker_name'].split('@')[0].toLowerCase() != this.auth.username.split('@')[0].toLowerCase())){
              this.router.navigate(['/access-denied'],{queryParams: this.queryParams});
            }

            if (this.interaction["metadata_channel_unique_name"] == "ivr") {
              this.transcribeButton = false;
            }

            Object.keys(this.interaction)
              .filter((x) => typeof this.interaction[x] !== 'object')
              .forEach((x) => {
                var field = x;
                sec = this.interaction[x];
                if (field === "call_recording_duration_secs"){
                  this.interactionDetails[x] = Math.floor(sec/60).toString().padStart(2, '0')+':'+Math.floor(sec%60).toString().padStart(2, '0');
                } else if (field != "auto_fle" && field != "auto_ple") {
                  this.interactionDetails[x] = this.interaction[x];
                }
                if (field === "data_worker_name"){
                  this.agentMail = this.interaction[x];
                }

                this.transferDetails = [{
                  metadata_conversation_uuid: interaction.metadata_conversation_uuid,
                  call_recording_id: interaction.call_recording_id,
                  data_transfer_mode: interaction.data_transfer_mode,
                  data_transfer_type: interaction.data_transfer_type,
                  transfer_initiated: !!(interaction.data_transfer_mode && interaction.data_transfer_type)
                }];
                
                //  Debugging API Response and Extracted Transfer Details
                console.log("API Response:", interaction);
                console.log("Extracted Transfer Details:", this.transferDetails);
              });            
              if(this.interaction["qa_form"] != null){
                // this.my_json = this.interaction["qa_form"];
                this.interaction["agent_approval_status"] == "Dispute" ? this.editFlag = true : this.editFlag = false;
                this.qa_form_json = this.interaction["qa_form"];
                this.agent_approval_status = this.interaction["agent_approval_status"];
                this.enableAccept = this.agent_approval_status ? false : true;

              } else {
                this.editFlag = true;
                this.qa_form_json = JSON.parse(JSON.stringify(this.filterSystem.clientConfig.CI_QA_FORM));
              }
// try{
            //   hold_periods = this.interaction["xv_journal_metrics"]["HOLD_PERIODS"];
            // } catch (err){
            //   console.log("Unable to assign HOLD_PERIODS array. Error is :", err);
            // }
            // var end = sec;
            // for (let i = 0; i < hold_periods.length; i++) {
            //   if(hold_periods[i]["hold"]=="start"){
            //     this.start_queue.push(hold_periods[i]["time"]);        
            //   } else {
            //     this.end_queue.push(hold_periods[i]["time"]);
            //     if(i<hold_periods.length-1){
            //       if(hold_periods[i+1]["hold"]=="start"){
            //         if(this.start_queue.length > 0){
            //           segments_array.push({
            //             startTime: this.start_queue[0],
            //             endTime: this.end_queue[this.end_queue.length-1],
            //             color: "orange",                  
            //           });

            //           this.start_queue = [];
            //           this.end_queue = [];
            //         } else {
            //           segments_array.push({
            //             startTime: "0",
            //             endTime: this.end_queue[this.end_queue.length-1],
            //             color: "orange",                  
            //           });
            //           this.end_queue = [];
            //         }
            //       }
            //     } else {
            //       if(this.start_queue.length > 0){
            //         segments_array.push({
            //           startTime: this.start_queue[0],
            //           endTime: this.end_queue[this.end_queue.length-1],
            //           color: "orange",                  
            //         });
            //         this.start_queue = [];
            //         this.end_queue = [];
            //       } else {
            //         segments_array.push({
            //           startTime: "0",
            //           endTime: this.end_queue[this.end_queue.length-1],
            //           color: "orange",                  
            //         });
            //         this.end_queue = [];
            //       }
            //     }   
            //   }   
            // }
            // if (this.start_queue.length > 0){
            //   segments_array.push({
            //     startTime: this.start_queue[0],
            //     endTime: end,
            //     color: "orange",                  
            //   });
            //   this.start_queue = [];
            // }
            this.isChat =
              interaction.interaction_type?.toLowerCase() === 'chat' ||
              interaction["metadata_channel_unique_name"]?.toLowerCase() === 'chat' ||
              interaction["metadata_channel_unique_name"]?.toLowerCase() === 'email' ||
              interaction["metadata_channel_unique_name"]?.toLowerCase() === 'video' ||
              interaction["metadata_channel_unique_name"]?.toLowerCase() === 'chat-training' ||
              interaction["metadata_channel_unique_name"]?.toLowerCase() === 'training-voice' ||
              (
                interaction["metadata_channel_unique_name"]?.toLowerCase() === 'voice' &&
                interaction["data_resource_type"]?.toLowerCase() === 'worker'
              );
            this.cd.markForCheck();
          }),
          switchMap((interaction) => {
            // loading + no errors wrapper check
            if (!!interaction.data) {
              // if (this.isChat) {
              //   return this.filterSystem
              //     .getTranscript(interaction.data.call_recording_id)
              //     .pipe(
              //       tap((transcript) => {
              //         this.chatTurns = transcript;
              //       })
              //     );
              // } else {
                return this.media.getMediaUrls(interaction.data.call_recording_id)
                  .pipe(
                    tap((urls) => {
                      if (urls.audioUrl) {
                        this.audioUrls = urls.audioUrl;

                        // if (urls.videoUrl != null && urls.videoUrl.length > 0) {
                        //   this.videoUrls = urls.videoUrl;
                        // }

                        if (urls.screenUrl != null && urls.screenUrl.length > 0) {
                          this.screenUrls = urls.screenUrl;
                        }
                        
                        if (this.interaction["metadata_channel_unique_name"] == "ivr") {
                          this.channelOneTitle = "Caller";
                          this.channelTwoTitle = "Bot";
                        }
                        
                        const options: Peaks.PeaksOptions = {
                            
                          mediaElement: this.audioElement.nativeElement,
                          dataUri: {
                            arraybuffer: urls.datUrl,
                          },
                          overview:{
                            container: this.waveformElement.nativeElement,
                            // Default point marker color
                            pointMarkerColor: 'blue',

                            // if true, emit cue events on the Peaks instance (see Cue Events)
                            emitCueEvents: true,

                            // Enables point markers to be shown on the waveform views
                            enablePoints: true,

                            // Enables segments to be shown on the waveform views
                            enableSegments: true,
                            segmentOptions: {
                              // Enable segment markers
                              markers: true,
                              // Enable segment overlays
                              overlay: false,

                              // Color for segment start marker handles
                              startMarkerColor: 'red',

                              // Color for segment end marker handles
                              endMarkerColor: 'red',

                              // Segment waveform color
                              waveformColor: '#ff851b',

                              // Segment overlay color
                              overlayColor: '#ff0000',

                              // Segment overlay opacity
                              overlayOpacity: 0.3,

                              // Segment overlay border color
                              overlayBorderColor: 'red',

                              // Segment overlay border width
                              overlayBorderWidth: 2,

                              // Segment overlay border corner radius
                              overlayCornerRadius: 5,

                              // Segment overlay offset from the top and bottom of the waveform view, in pixels
                              overlayOffset: 25,

                              // Segment overlay label alignment, either 'top-left' or 'center'
                              overlayLabelAlign: 'top-left',

                              // Segment overlay label offset, in pixels
                              overlayLabelPadding: 8,

                              // Segment overlay label color
                              overlayLabelColor: 'red',

                              // Segment overlay font family
                              overlayFontFamily: 'sans-serif',

                              // Segment overlay font size
                              overlayFontSize: 12,

                              // Segment overlay font style
                              overlayFontStyle: 'normal'
                                
                            },
                              
                          },
                          segments: segments_array,
                            
                        };
                        

                        this.wave = Peaks.init(options, () => {
                          this.waveformLoaded = true;
                          this.cd.detectChanges();
                        });
                      } else {
                        this.errorAudio = true;
                      }
                    }),
                    switchMap((urls) => {
                      this.transcriptUrl = urls.transcriptUrl;
                      if (urls.transcriptUrl) {
                        return this.media.getTranscript(urls.transcriptUrl)
                          .pipe(
                            tap((transcript) => {
                              const rawTurns = (transcript as any).turnsArray;
                              if (!(transcript as any).turns_array && Array.isArray(rawTurns)) {
                                (transcript as any).turns_array = rawTurns.map((t, index) => ({
                                  turn_index: t.Sequence || index + 1,
                                  turn_text: t.TurnText || '',
                                  source: t.Source || 'Unknown',
                                  start_time: typeof t.start_time === 'number' ? t.start_time : null,
                                  end_time: typeof t.end_time === 'number' ? t.end_time : null,
                                  words_array: [],
                                  ...t
                                }));
                              }
                              const turnsArray = transcript.turns_array || [];
                              if (transcript.metadata) {
                                this.turns = turnsArray;
                                if (this.interaction["metadata_channel_unique_name"] == "ivr") {
                                  for (let turn of this.turns) {
                                    if (turn.source === 'Agent') turn.source = 'Bot';
                                  }
                                } else if (transcript.metadata.speaker_names?.length >= 2) {
                                  this.channelOneTitle = transcript.metadata.speaker_names[0];
                                  this.channelTwoTitle = transcript.metadata.speaker_names[1];
                                }
                                const mappedSentiment =
                                  this.interaction.sentiment?.map((s) => {
                                    return [
                                      turnsArray?.[s[0]]?.start_time ?? (transcript.metadata.duration / 1000),
                                      s[1],
                                    ];
                                  }) || [];
                                }})
                              );
                      } else {
                        this.errorTranscript = true;
                        return of({ loading: true });
                      }
                    })
                );
              // }
            } else {
              return of({ loading: true });
            }
          })
        ),
      this.filterSystem
        .getChart<Sequence>('transfer_sequence', undefined, {
          user_filters: [{ filter_name: FilterNames.call_recording_id, filter_value: id }],
        })
        .pipe(
          loadingMap((x) => (Array.isArray(x) ? x : [])),
          loadingTap((transfer) => (this.transferSequence = transfer))
        ),
      this.filterSystem
        .getChart<Sequence>('call_sequence', undefined, {
          user_filters: [{ filter_name: FilterNames.call_recording_id, filter_value: id }],
        })
        .pipe(
          loadingMap((x) => (Array.isArray(x) ? x : [])),
          loadingTap((call) => (this.callSequence = call))
        )
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        setTimeout(() => this.cd.detectChanges());
      });
  }

  public openImages(violation) {
    this.dialog.open(ImageViewerComponent, {
      minHeight: "200px",
      minWidth: "300px",
      data: {
        imgSrc: violation["tableData"]["Images"],
      },
    });
  }

  public getComplianceData(id: string): void {
    this.filterSystem.getComplianceData({call_recording_id: id})
    .subscribe(
      (data) => {
        this.complianceData = [];
        if (data instanceof Array && data.length > 0) {
          data.forEach(item => {
            let complianceDetails = {
              "tableData": {
                "Images": item?.["image_file"] ? item?.["image_file"] : [],
                "Timestamp": item?.timestamp,
                "Reason": item?.reason,
              }
            };
            let personAvg = 0, deviceAvg = 0, personCount = 0, deviceCount = 0;
            item?.objects.forEach((obj) => {
              if (obj.object.toLowerCase().trim() == "person") {
                  personAvg += obj.conf;
                  personCount++;
              } else {
                  deviceAvg += obj.conf;
                  deviceCount++;
              }
            });
            if(personCount > 0) {
              let confAvg = (personAvg / personCount) * 100
              complianceDetails["shoulderSurfing"] = {
                "Compliance Missed": "Shoulder Surfing",
                "Model Confidence": confAvg.toFixed(2)
              }
            }
            if(deviceCount > 0) {
              let confAvg = (deviceAvg / deviceCount) * 100
              complianceDetails["deviceDetected"] = {
                "Compliance Missed": "Device Detected",
                "Model Confidence": confAvg.toFixed(2)
              }
            }
            this.complianceData.push(complianceDetails);
          });
        }
        this.cd.markForCheck();
    })
  }

  public accordionSelected(_selectedPanes: AccordionItemComponent[]): void {
    this.cd.markForCheck();

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.settings.saveUserSettings().subscribe();
  }

  public setTime(seconds: number): void {
    this.audioElement.nativeElement.currentTime = seconds;
    this.audioElement.nativeElement.play();
    this.cd.markForCheck();
  }

  public play(): void {
    this.audioElement.nativeElement.play();
    this.cd.markForCheck();
  }

  public pause(): void {
    this.audioElement.nativeElement.pause();
    this.cd.markForCheck();
  }

  public restart(): void {
    if (this.followTranscript) {
      document
        .getElementById('turn_0')
        .scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

      this.isScrollingFromTranscript = true;
    }

    this.audioElement.nativeElement.currentTime = 0;
    this.cd.markForCheck();
  }

  public setPlayBackRate(speed : string){
    switch(speed){
      case "1x":
        this.audioElement.nativeElement.playbackRate = 1.0;
        break;
      case "1.25x":
        this.audioElement.nativeElement.playbackRate = 1.25;
        break;
      case "1.5x":
        this.audioElement.nativeElement.playbackRate = 1.5;
        break;
      case "2x":
        this.audioElement.nativeElement.playbackRate = 2.0;
        break;
    }

  }

  public selectMotiveA(motive: Motive): void {
    this.filterSystem.setFilter(FilterNames.call_motive_a, motive.motive_a);
    this.filterSystem.updateFilters();
  }

  public selectMotiveB(motive: Motive): void {
    this.filterSystem.setFilter(FilterNames.call_motive_b, motive.motive_b);
    this.filterSystem.updateFilters();
  }

  public selectRcc(rcc: Rcc): void {
    this.filterSystem.setFilter(FilterNames.rcc_name, rcc.rcc_item);
    this.filterSystem.updateFilters();
  }

  public selectOffer(offer: Offer): void {
    this.filterSystem.setFilter(FilterNames.speed, offer.offer_speed);
    this.filterSystem.updateFilters();
  }

  public selectQueue(queue: string): void {
    this.filterSystem.setFilter(FilterNames.call_queue, queue);
    this.filterSystem.updateFilters();
  }

  public selectProfanity(profanity: Profanity): void {
    this.filterSystem.setFilter(FilterNames.profanity_type, profanity.Profanity);
    this.filterSystem.updateFilters();
  }

  public selectEscalation(escalation: Escalation): void {
    this.filterSystem.setFilter(FilterNames.escalation_type, escalation.Escalation);
    this.filterSystem.updateFilters();
  }

  public selectExtract(extract_entity: any): void {
    this.filterSystem.setFilter(FilterNames.extract_class, extract_entity['Extract Class']);
    this.filterSystem.updateFilters();
  }

  public selectCallProcedureName(call_procedure: any): void {
    this.filterSystem.setFilter(FilterNames.procedure_name, call_procedure['Procedure Name']);
    this.filterSystem.updateFilters();
  }

  public selectCallProcedureClass(call_procedure: any): void {
    this.filterSystem.setFilter(FilterNames.procedure_class, call_procedure['Procedure Class']);
    this.filterSystem.updateFilters();
  }

  public selectTurn(turn?: number): void {
    if (this.isChat) {
      document
        .getElementById(`turn_${turn}`)
        .scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

      return;
    }

    if (turn > 0) {
      this.setTime(this.turns[turn - 1]?.start_time);
    }

    this.cd.markForCheck();
  }

  public goToInteraction(call: string): void {
    this.interaction = undefined;
    this.interactionDetails = undefined;

    this.router.navigate(['/interactions', call], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });

    this.cd.markForCheck();
  }

  public onTextChange(question: any): void {
    question.charCount = question.selectedValue?.length || 0;
  }

  getTextLength(text: string): number {
    return text?.length || 0;
  }

  //public downloadTranscript(): void {
  //  this.bottomSheet.open(ChartExportComponent, {
  //    data: {
  //      callRecordingId: this.interaction.call_recording_id,
  //    } as ChartExportBottomSheetInjectionData,
  //  });
  //}

  public downloadAudio(): any {
    this.downloadFileService.downloadFile(this.audioUrls[0])
    .subscribe(response =>
    {
      let blob:Blob = response.body as Blob;
      let link = document.createElement('a');
      link.download = this.interaction.call_recording_id+'_audio-recording.mka';
      link.href = window.URL.createObjectURL(blob);
      link.click();
    })
  }

  public downloadTranscript(): any {
    let csvRows = [];
    const headers = ['Speaker', 'Relative Time', 'Turn Number', 'Text'];
    csvRows.push(headers.join(','));
    let minutes, seconds, relativeTime;
    
    for (let index = 0; index < this.turns.length; index++) {
      minutes = Math.floor(this.turns[index].start_time/60);
      seconds = Math.floor(this.turns[index].start_time%60);
      relativeTime = minutes.toString()+':'+seconds.toString();
      csvRows.push(([this.turns[index].source,relativeTime , this.turns[index].turn_index, "\"" + this.turns[index].turn_text + "\""]).join(','));
      
    }
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    let link = document.createElement('a');
    link.download = this.interaction.call_recording_id+'_transcript.csv';
    link.href = window.URL.createObjectURL(blob);
    link.click();
  }

  public downloadQAForm() : void {
    console.log("Entered download QA Form");
    let csvRows = [];
    Object.keys(this.interaction)
              .filter((x) => typeof this.interaction[x] !== 'object')
              .forEach((x) => {
                var field = x;
                
                if (field !== "qa_form"){
                  if (field === "call_recording_duration_secs"){
                    var sec = Number(this.interaction[field]);
                    csvRows.push(([this.filterSystem.singularAliasOf[field], Math.floor(sec/60).toString().padStart(2, '0')+':'+Math.floor(sec%60).toString().padStart(2, '0')]).join(','));
                  } else {
                    csvRows.push(([this.filterSystem.singularAliasOf[field], this.interaction[field]]).join(','));
                  }
                }     
              });
    csvRows.push((['QA Ticket Number',this.qa_form_json.metadata.qa_ticket_number]).join(',')); 
    csvRows.push((['Audit Time', this.qa_form_json.metadata.audit_time]).join(','));
    csvRows.push('');
    csvRows.push('Parameters');
    for (let i = 0; i < this.qa_form_json.data.length; i++) {
      csvRows.push((['Section Name', this.qa_form_json.data[i].section_name]).join(','));
      csvRows.push((['Section Score', this.calculateSectionScore(i)]).join(','));
      csvRows.push((['Question', 'Selected Option', 'Score', 'Comments']).join(','));
      for (let j = 0; j < this.qa_form_json.data[i].questions.length; j++) {
        csvRows.push(([this.qa_form_json.data[i].questions[j].question_text, this.qa_form_json.data[i].questions[j].selected_option, this.qa_form_json.data[i].questions[j].calculated_score, this.qa_form_json.data[i].questions[j].comments]).join(','));
      }
      csvRows.push('');    
    }
    csvRows.push((['QA Final Comments', this.qa_form_json.metadata.qa_comments]).join(','));
    csvRows.push(''); 
    csvRows.push((['Total Score', this.assignScore()]).join(','));
    csvRows.push(''); 
    if(this.qa_form_json.metadata.agent_comments != ''){
      csvRows.push((['Agent Comments', this.qa_form_json.metadata.agent_comments]).join(','));
      csvRows.push('');
      csvRows.push((['Agent Response', this.agent_approval_status]).join(','));
    }
    console.log("CSV Rows: ", csvRows);
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    let link = document.createElement('a');
    link.download = this.interaction.call_recording_id+'_audit_qa_form.csv';
    link.href = window.URL.createObjectURL(blob);
    link.click();

  }

  public getDropdownOptions(question: any, index: number): any[] {
    if (question.conditional && question.dependsOn) {
      const parentQuestion = this.qa_form_json.additional_questions.find(
        (q: any) => q.uniqueId === question.dependsOn
      );
      const parentValue = parentQuestion?.selectedValue;
      return question.options_map ? (question.options_map[parentValue] || []) : question.options || [];
    }
    return question.options || [];
  }

  public load_transcript : boolean = true;
  
  public process_transcript() : void {
    this.load_transcript = true;

    let transcript_demand = this.filterSystem.getOnDemandTranscript
    (this.interactionDetails.call_recording_timestamp, this.interactionDetails.call_recording_id);
    this.load_transcript = false;
    
    if (transcript_demand) {
      this.refreshWebsite();
    }
  }

  public refreshWebsite() : void {
    const pollInterval = 15000; // 15 seconds
    const pollDuration = 120;
    let timeElapsed = 0;
    let pollingSubscription : Subscription;

    pollingSubscription = interval(pollInterval)
    .pipe( 
      takeWhile(() => timeElapsed < pollDuration)
    )
    .subscribe(() => {
      this.media.getMediaUrls(this.interactionDetails.call_recording_id)
      .subscribe(
        (response) => {
          timeElapsed += pollInterval / 1000;
          if (response["transcriptUrl"]) {
            this.media.getTranscript(response["transcriptUrl"])
            .pipe(
              tap((transcript) => {
                const rawTurns = (transcript as any).turnsArray;
                if (!(transcript as any).turns_array && Array.isArray(rawTurns)) {
                  (transcript as any).turns_array = rawTurns.map((t, index) => ({
                    turn_index: t.Sequence || index + 1,
                    turn_text: t.TurnText || '',
                    source: t.Source || 'Unknown',
                    start_time: typeof t.start_time === 'number' ? t.start_time : null,
                    end_time: typeof t.end_time === 'number' ? t.end_time : null,
                    words_array: [],
                    ...t
                  }));
                }
                const turnsArray = transcript.turns_array || [];
                this.turns = turnsArray;
                // Safe access for metadata
                if (transcript.metadata) {
                  if (this.interaction["metadata_channel_unique_name"] === "ivr") {
                    for (let turn of this.turns) {
                      if (turn.source === 'Agent') turn.source = 'Bot';
                    }
                  } else if (transcript.metadata?.speaker_names?.length >= 2) {
                    this.channelOneTitle = transcript.metadata.speaker_names[0];
                    this.channelTwoTitle = transcript.metadata.speaker_names[1];
                  }
                  const mappedSentiment =
                  this.interaction.sentiment?.map((s) => {
                    return [
                      turnsArray?.[s[0]]?.start_time ?? transcript.metadata.duration / 1000,
                      s[1],
                    ];
                  }) || [];
                }
                this.transcribeButton = true;
                this.load_transcript = true;
              })
            )
            .subscribe(() => {
              setTimeout(() => this.cd.detectChanges());
            });
            pollingSubscription.unsubscribe();
          }
          if (timeElapsed >= pollDuration) {
            document.getElementById("transcribe_message").innerHTML = "It seems to be taking a while. Please try after some time.";
          }
        },
        (error) => {}
      );
    }); 
  }

  public createMailMessage() : String {
    var htmlMessage = "<html><h3>Details</h3><br><table border = '1'><tr><th>Field Name</th><th>Value</th></tr>";
    Object.keys(this.interaction)
              .filter((x) => typeof this.interaction[x] !== 'object')
              .forEach((x) => {
                var field = x;
                
                if (field !== "qa_form"){
                  if (field === "call_recording_duration_secs"){
                    var sec = Number(this.interaction[field]);
                    htmlMessage += "<tr><td>"+this.filterSystem.singularAliasOf[field]+"</td><td>"+(Math.floor(sec/60).toString().padStart(2, '0')+':'+Math.floor(sec%60).toString().padStart(2, '0'))+"</td></tr>";
                  } else {
                    htmlMessage += "<tr><td>"+this.filterSystem.singularAliasOf[field]+"</td><td>"+this.interaction[field]+"</td></tr>"
                  }
                }     
              });
              
    htmlMessage += "<tr><td>QA Ticket Number</td><td>"+this.qa_form_json.metadata.qa_ticket_number+"</td></tr>"
    htmlMessage += "<tr><td>Audit Time</td><td>"+this.qa_form_json.metadata.audit_time+"</td></tr>"
    htmlMessage += "<tr><td>Monitor Date</td><td>"+this.qa_form_json.metadata.monitor_date+"</td></tr>"
    htmlMessage += "</table><br>";

    // Add additional Question Top alignment
    for (let question of this.qa_form_json.additional_questions) {
      if(question.field_alignment === 'top') {
        htmlMessage += "<p><h4>"+ question.questionDisplayName +"</h4></p>";
        htmlMessage += "<p>"+ question.selectedValue +"</p>";
      }
    }

    htmlMessage += "<h3>Parameters</h3>";
    for (let i = 0; i < this.qa_form_json.data.length; i++) {
      htmlMessage += "<p><h4>Section Name : "+this.qa_form_json.data[i].section_name+"</h4></p>";
      htmlMessage += "<p><h4>Section Score : "+this.calculateSectionScore(i)+"</h4></p>";
      htmlMessage += "<table border = 1><tr><th>Question</th><th>Selected Option</th><th>Score</th><th>Comments</th></tr>";
      for (let j = 0; j < this.qa_form_json.data[i].questions.length; j++) {
        htmlMessage += "<tr><td>"+this.qa_form_json.data[i].questions[j].question_text+"</td><td>"+this.qa_form_json.data[i].questions[j].selected_option+"</td><td>"+this.qa_form_json.data[i].questions[j].calculated_score+"</td><td>"+this.qa_form_json.data[i].questions[j].comments+"</td></tr>";
      }
      htmlMessage += "</table>";   
    }

    // Add additional Question Bottom alignment
    for (let question of this.qa_form_json.additional_questions) {
      if(question.field_alignment === 'bottom') {
        htmlMessage += "<p><h4>"+ question.questionDisplayName +"</h4></p>";
        htmlMessage += "<p>"+ question.selectedValue.replace(/\n/g, '<br>') +"</p>";
      }
    }

    htmlMessage += "<br><h4>QA Final Comments : </h4>"+this.qa_form_json.metadata.qa_comments.replace(/\n/g, '<br>');
    htmlMessage += "<br><h4>Total Score : "+ this.assignScore() + "</h4>";
    // htmlMessage += "<br><h5>Please acknowledge the score in the below link - </h5>";
    // htmlMessage += "<br><a href=\""+ window.location.href + "\">Click the link here<a></html>";
    return htmlMessage;
  }

  public openScreenRec() : void {
    
    window.open(this.screenUrls[0]);
  }



  public setScore(question: any) {
        if(question.option_scores) {
          switch(question.selected_option){
            case "Yes":
              for (let index = 0; index < question.option_scores.length; index++) {
                if (question.option_scores[index].key == "Yes") {
                  question.calculated_score = question.option_scores[index].value.toString();
                }
              }
              break;

            case "No":
              for (let index = 0; index < question.option_scores.length; index++) {
                if (question.option_scores[index].key == "No") {
                  question.calculated_score = question.option_scores[index].value.toString();
                }
              }
              break;

            case "-":
              for (let index = 0; index < question.option_scores.length; index++) {
                if (question.option_scores[index].key == "-") {
                  question.calculated_score = "0";
                }
              }
              break;

            case "Unsure":
              for (let index = 0; index < question.option_scores.length; index++) {
                if (question.option_scores[index].key == "Unsure") {
                  question.calculated_score = question.option_scores[index].value.toString();
                }
              }
              break;

            case "N/A":
              question.calculated_score = "0";
              break;
            default:
              question.calculated_score = question.selected_option;
              break;
          }
        }
  }
   
   
  public assignScore() : any {
    var temp = this.qa_form_json.metadata.qa_overall_score;
    var tempMax = this.qa_form_json.metadata.qa_max_score;
    var flag = false;
    for (let i = 0; i < this.qa_form_json?.data.length; i++) {
      for (let j = 0; j < this.qa_form_json?.data[i].questions.length; j++) {
        if (this.qa_form_json?.data[i].questions[j].calculated_score != "AutoFail" && this.qa_form_json?.data[i].questions[j].selected_option != "N/A") {
          var a = Number(this.qa_form_json?.data[i].questions[j].calculated_score);
          temp += a;
        } else if (this.qa_form_json?.data[i].questions[j].selected_option === "N/A") {
            const options = this.qa_form_json?.data[i].questions[j].option_scores;
            if (options && Array.isArray(options)) {
              for (let k = 0; k < options.length; k++) {
                if (options[k].key === "Yes") {
                  const yesValue = Number(options[k].value);
                  tempMax -= Math.abs(yesValue);
                  break;
                }
              }
            }
          }
        else {
          flag = true;
        }
      }
    }
    if(flag == false) {
      if(this.qa_form_json) {
        this.qa_form_json.data[this.qa_form_json?.data.length-1].qa_overall_score = temp;
        this.qa_form_json.metadata.qa_max_score = tempMax;
      }
      this.is_autofail = false;
      return temp;
    } else {
      this.qa_form_json.data[this.qa_form_json?.data.length-1].qa_overall_score = 0;
      this.qa_form_json.metadata.qa_max_score = tempMax;
      this.is_autofail = true;
      return 0;
    }
  }

  public getMaxScore(): number {
    let maxScore = 0;

    for (let i = 0; i < this.qa_form_json?.data.length; i++) {
      const questions = this.qa_form_json.data[i].questions;

      for (let j = 0; j < questions.length; j++) {
        const question = questions[j];

        if (question.selected_option === "N/A") {
          const yesOption = question.option_scores.find(opt => opt.key === "Yes");
          if (yesOption && !isNaN(Number(yesOption.value))) {
            continue;
          }
        }

        const numericOptions = question.option_scores
          .map(opt => Number(opt.value))
          .filter(val => !isNaN(val));

        if (numericOptions.length > 0) {
          maxScore += Math.max(...numericOptions);
        }
      }
    }

    // Update in metadata if needed
    this.qa_form_json.metadata.qa_max_score = maxScore;

    return maxScore;
  }

  public calculateSectionScore(i : number) : any {
    if (this.qa_form_json?.data[i].section_name == "Professional Conduct") {
      for (let index = 0; index < this.qa_form_json?.data[i].questions.length; index++) {
        if (this.qa_form_json?.data[i].questions[index].calculated_score != "AutoFail") {
          this.qa_form_json.data[i].section_score = "Pass";
        } else {
          this.qa_form_json.data[i].section_score = "Fail";
          break;
        }
      }
      return this.qa_form_json?.data[i].section_score;
    }
    else {
      var temp = Number(this.qa_form_json?.data[i].section_score);
      for (let j = 0; j < this.qa_form_json?.data[i].questions.length; j++) {
        if(this.qa_form_json?.data[i].questions[j].calculated_score != "AutoFail" || this.qa_form_json?.data[i].questions[j].calculated_score != "N/A"){
          var b = Number(this.qa_form_json?.data[i].questions[j].calculated_score);
          temp += b;
        }
      }
      return temp;
    }
  }

  public startTime : number; 
  public stopwatchInterval; 
  public timestamp: number = new Date().getTime();
  public firstTimeStart = true;
  public calculatedTime = 0;
  public displayTime: string = "";
  public start_button_flag = true;
  public pause_button_flag = false;

  public startStopwatch(): void {
    this.start_button_flag = false;
    this.pause_button_flag = true;
    if(this.firstTimeStart){
      this.startTime = new Date().getTime();
      this.firstTimeStart = false;
    }
    if (!this.stopwatchInterval) {
      this.stopwatchInterval = setInterval(this.updateStopwatch, 1000, this.startTime, this.calculatedTime);  
    }
  }

  public pauseStopwatch(): void {
    this.pause_button_flag = false;
    this.start_button_flag = true;
    clearInterval(this.stopwatchInterval);  
    this.calculatedTime = this.calculatedTime + new Date().getTime() - this.startTime;   
    this.stopwatchInterval = null;    // reset the interval variable
    this.firstTimeStart = true;
    
  }

  public stopStopwatch(): void {
    var elapsedTime = this.calculatedTime;
    var seconds = (elapsedTime / 1000) % 60; 
    var minutes = ((elapsedTime / 1000) / 60); 
    var hours = (((elapsedTime / 1000) / 60) / 60); 
    this.qa_form_json.metadata.audit_time = Math.floor(hours).toString().padStart(2, '0') + ":" + Math.floor(minutes).toString().padStart(2, '0') + ":" + Math.floor(seconds).toString().padStart(2, '0'); 
  }

  public resetStopwatch(): void {
    this.pauseStopwatch();     // stop the interval
    this.calculatedTime = 0; 
    this.firstTimeStart = true;  
    document.getElementById("stopwatch").innerHTML = "Audit Time: 00:00:00";    // reset the display
    console.log("reset");
  }
  
  public updateStopwatch(startTimeU : number, calTime: number): void {
    var currentTime = new Date().getTime();
    var elapsedTime = calTime + Number(currentTime) - Number(startTimeU); 
    var seconds = (elapsedTime / 1000) % 60; 
    var minutes = ((elapsedTime / 1000) / 60); 
    var hours = (((elapsedTime / 1000) / 60) / 60); 
    this.displayTime = "Audit Time: " + Math.floor(hours).toString().padStart(2, '0') + ":" + Math.floor(minutes).toString().padStart(2, '0') + ":" + Math.floor(seconds).toString().padStart(2, '0'); 
    document.getElementById("stopwatch").innerHTML = this.displayTime;     // update the display
  }

  public fill_blank_values = false;

  public submitForm(form: NgForm) : void {
    // this.fill_blank_values = false;
    // for (let i = 0; i < this.my_json.length; i++) {
    //   for (let j = 0; j < this.my_json[i].questions.length; j++) {
    //     if (this.my_json[i].questions[j].selected_option === "-") {
    //       // console.log("blank value");
    //       this.fill_blank_values = true;
    //       break;
    //     } 
    //   }
    // }
    // if (this.fill_blank_values == true) {
    //   document.getElementById("submit_message").innerHTML = "Fill all the values";
    // } 
    // else{
    const date = new Date();
    this.qa_form_json.metadata.monitor_date = date?.toLocaleString('en-US');
      if(this.pause_button_flag){
        this.pauseStopwatch();
      }
      this.stopStopwatch();
      var htmlMessage = this.createMailMessage();
      htmlMessage += "<br><h4>Please acknowledge the score in the below link - </h4>";
      htmlMessage += "<a href=\""+ window.location.href + "\">Click the link here<a></html>";
      var subject = "QA Audit : "+this.interaction.call_recording_id;
      var request = {
        "data": this.qa_form_json,
        "approval_status": null,
        "qa_overall_score": this.assignScore().toString()
      }
    this.filterSystem.updateQaFormJson(this.interaction.call_recording_id, request, htmlMessage);
    this.filterSystem.sendEmail(this.auth.getUserName()+","+this.agentMail, this.filterSystem.clientConfig.CI_QA_SUPERVISORS, subject, htmlMessage);
      // alert("Form submitted and Mail sent successfully");
      this.snackbarService.openSnackbar(
        'Form submitted and Mail sent successfully',
        undefined,
        {
          duration: 4000,
        }
      );
    // }
    
  }

  objectKeys(obj: any): string[] {
    return Object.keys(obj);
  }

  
  public newwin(data: any) {
    this.dialog.open(DialogComponent, {
      data: data
    });
  }

  getFleInfo(value) {
    return value.split('-');
  }

  isFleStatusFail(value:string) {
    return value.toLowerCase().includes('fail') ? true : false;
  }

  getArray(total: number): number[] {
    return new Array(total);
  }

  openDialog(statusEvent): void {
    const dialogRef = this.dialog.open(DialogOverview, {
      data: { interactionId: this.interaction.call_recording_id, status: statusEvent, comment: this.qa_form_json.metadata.agent_comments, htmlMessage: this.createMailMessage(), recipientList : this.agentMail+","+this.interaction['qa_email']},
      width: '400px'
    }
    );

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
    });
  }
}


@Component({
  selector: 'dialog-overview',
  templateUrl: 'dialog-overview.html',
  styleUrls: ['./interaction-view.component.scss'],
})
export class DialogOverview {
  constructor(
    public dialogRef: MatDialogRef<DialogOverview>,
    public readonly filterSystem: InteractionFilterSystemService,
    public snackbarService: SnackbarService,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  onNoClick(): void {
    this.dialogRef.close();
  }

  submitForm(): void {
    var request = {
      "approval_status": this.data.status,
      "agent_comment": this.data.comment
    }
    var htmlMessage = this.data.htmlMessage;
    htmlMessage += "<br><h4>Agent Comments : </h4>"+this.data.comment;
    htmlMessage += "<br><h4>Agent Response : </h4>"+this.data.status;
    htmlMessage += "<br></html>";
    var subject = "QA Audit : Agent Feedback : "+this.data.interactionId;
    this.filterSystem.updateAgentApproval(this.data.interactionId, request);
    this.filterSystem.sendEmail(this.data.recipientList, this.filterSystem.clientConfig.CI_QA_SUPERVISORS, subject, htmlMessage);
    this.snackbarService.openSnackbar(
      'Successfully submitted your response',
      undefined,
      {
        duration: 4000,
      }
    );
    this.dialogRef.close();
  }
}
