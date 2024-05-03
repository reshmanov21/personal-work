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
  HostListener,
  Directive,
  HostBinding,
  Inject
} from '@angular/core';

import { Router, ActivatedRoute } from '@angular/router';
import {switchMap, takeUntil, filter, tap, catchError, take, takeWhile} from 'rxjs/operators';
import {of, Subject, fromEvent, zip, Observable, interval, Subscription} from 'rxjs';

import { SnackbarService } from 'src/app/services/snackbar.service';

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

import { Escalation, KnownChartData, KnownChartDataType, Motive, Offer, Profanity, Rcc } from 'src/app/models/interaction';
import { ScrollDispatcher } from '@angular/cdk/overlay';
import { Turn } from 'src/app/models/transcript';

import * as Peaks from 'src/vendor/peaks.js-2.0.2/peaks';

import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';
import {
  FilterSystem
} from '../../../models/filters-system';
import { UserSettingsService } from 'src/app/services/user-settings.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { DownloadFileService } from 'src/app/services/download-file.service';
import {
  ChartExportBottomSheetInjectionData,
  ChartExportComponent,
} from 'src/app/components/chart-export/chart-export.component';

import {
  MatDialog,
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';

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
  public waveformFlag = true;

  public transferSequence: Sequence[];
  public callSequence: Sequence[];

  public showExtraInformation = false;

  public channelOneTitle = 'Channel 1';
  public channelTwoTitle = 'Channel 2';
  public start_queue = [];
  public end_queue = [];
  public agentMail = "";

  public get selectedAccordions(): { [key: string]: boolean } {
    if (!this.settings.settings.default.interaction_view_panes) {
      this.settings.settings.default.interaction_view_panes = {};
    }

    return this.settings.settings.default.interaction_view_panes;
  }

  public sentimentChart = anychart.line().padding(0, 0, 0, 0).xAxis(false).yAxis(false);

  public audioUrls: string[];

  public videoUrls: string[];

  public transcriptUrl: string;

  title = 'QA-form';

  public questionScore : any;
  public selectedValue : string;
  public calculated_score : any;
  public section_score : any;
  public total = 100;
  public editFlag = true;
  public enableAccept = true;
  public agent_approval_status : any;
  public is_autofail = false;

 
  public my_json = [
    {
        "evaluation_score_type" : "dropdown",
        "section_name" : "Soft Skills and Professionalism",
        "section_score": "20",
        "titles" : [
          {
            "title" : "Question"
          },
          {
            "title" : "Evaluation"
          },
          {
            "title" : "Score"
          },
          {
            "title" : "Comments"
          }
        ],
        "questions" : [
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to/misses apology due to error or inconvenience",
                "definition" : "The member expressed dissatisfaction with BJ's, BJ's made an error, any other action warranting an apology by the champion/agent",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Uses excessive apologies",
                "definition" : "Repeated apologies that are excessive and add no value",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Misses or uses inappropriate empathy or rapport",
                "definition" : "Agents do not fish for opportunities but merely respond to events during the call",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to state desire to assist and follow through",
                "definition" : "Includes repeated statements/inability, lack of knowledge to follow-through, ex. I can't help you, That's not my job or I don't really know what we can do to help",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to use effective hostility diffusion skills",
                "definition" : "Makes ineffective or no effort to diffuse member anger or frustration",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            }
        ]
    },
    {
        "evaluation_score_type" : "dropdown",
        "section_name" : "Communication Skills",
        "section_score": "20",
        "titles" : [
          {
            "title" : "Question"
          },
          {
            "title" : "Evaluation"
          },
          {
            "title" : "Score"
          },
          {
            "title" : "Comments"
          }
        ],
        "questions" : [
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Unnecessarily repeats questions or information",
                "definition" : "Repetitive phrases, questions as placeholders",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Excessive dead air &/or Does not appropriately utilize hold",
                "definition" : "Uses Mute or mumbles while working to avoid silence; inappropriately/unnecessarily uses hold button. Longer than 6 seconds of silence is considered 'dead air'. Holds should be serviced (check in with member) every 2 minutes.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Champion or member misunderstands info/statement",
                "definition" : "Any communication that is not understood by member or agent requiring clarification or restatement, either due to agent's poor active listening skills or lack of effort in rephrasing statements",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Courtesy: Interrupts or talks over the member",
                "definition" : "Does not allow member to complete a sentence or explanation",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Courtesy: Argues with the member",
                "definition" : "Tells the member they disagree with them or angrily contradicts what the member says",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Courtesy: Ignores a member request",
                "definition" : "Does not respond to a direct member question or request. When member attempts to interrupt or interject, champion continues to talk ignoring the member.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            }
        ]
    },
    {
        "evaluation_score_type" : "dropdown",
        "section_name" : "Call Handling Basics",
        "section_score": "40",
        "titles" : [
          {
            "title" : "Question"
          },
          {
            "title" : "Evaluation"
          },
          {
            "title" : "Score"
          },
          {
            "title" : "Comments"
          }
        ],
        "questions" : [
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Uses incorrect/excessive authentication and/or incorrect call greeting/ending",
                "definition" : "Use the 1/3 (one-three) rule and ensure applied accurately: If member account comes through the IVR, only 1 piece of additional information is needed.  If there is no information from the member/caller 3 pieces of information are needed. Does not appropriately offer survey at the end of the call.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to understand or acknowledge the call reason/issue immediately",
                "definition" : "Does not use reassuring statements to demonstrate they understand the member's intent for calling",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to or delays in acknowledging member concerns",
                "definition" : "Concerns as expressed during the call",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Provides inaccurate or incomplete information to member",
                "definition" : "Flawed information even if corrected later in the call. Documentation errors noted separately below in completing the call.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to comply with client terminology guidelines",
                "definition" : "For example, 'customer' instead of 'member', 'store' instead of 'club'",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to use KB when appropriate",
                "definition" : "If search takes longer than 1 minute or champion calls help desk without reviewing the KB",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Fails to resolve the issue and/or follow the process to closure",
                "definition" : "Unsure: caller will need to call back or issue is referred to another group within BJs; Yes: issue could have been resolved by agent but was not resolved",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -20
                  },
                  {
                    "key" : "Unsure",
                    "value" : 0
                  } 
                ]
            }
        ]
    },
    {
        "evaluation_score_type" : "dropdown",
        "section_name" : "Completing the Call",
        "section_score": "20",
        "titles" : [
          {
            "title" : "Question"
          },
          {
            "title" : "Evaluation"
          },
          {
            "title" : "Score"
          },
          {
            "title" : "Comments"
          }
        ],
        "questions" : [
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Does not set or sets unrealistic expectations",
                "definition" : "Incorrect timing of action or promise of action that will not be taken",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Offers follow-up without member request",
                "definition" : "Solicited follow-up rather than having member drive the request.  Typically, follow-ups are every 3 business days.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Does not establish follow-up when required or member requested",
                "definition" : "Ignores member request.  Do not double dip with Communication Skill Ignores Member Request, which applies to other parts of the call.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -10
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Excessive/repetitive documentation ",
                "definition" : "Self-explanatory.  Both for zendesk documentation as well as email/chat interactions where appropriate.",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : -5
                  } 
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Inaccurate documentation ",
                "definition" : "Errors or incomplete information post-call in the documentation",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  } 
                ]
            }
        ]
    },
    {
        "evaluation_score_type" : "input_field",
        "section_name" : "Professional Conduct",
        "section_score" : "Pass",
        "audit_time" : "",
        "qa_ticket_number" : "",
        "qa_overall_score" : 100,
        "agent_approval_status": "",
        "agent_comments": "",
        "qa_comments": "",
        "titles" : [
          {
            "title" : "Question"
          },
          {
            "title" : "Evaluation"
          },
          {
            "title" : "Score"
          },
          {
            "title" : "Comments"
          }
        ],
        "questions" : [
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Uses profanity",
                "definition" : "Self explanatory",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  },
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "PII Failure",
                "definition" : "Self explanatory",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  },
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Hangs up on a member",
                "definition" : "Self explanatory",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  },
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Any fraud related to the member or call",
                "definition" : "Self explanatory",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  },
                ]
            },
            {
                "calculated_score" : "0",
                "comments" : "",
                "selected_option" : "-",
                "question_text" : "Uses unauthorized tools",
                "definition" : "Self explanatory",
                "option_scores" : [
                  {
                    "key" : "-",
                    "value" : 0
                  },
                  {
                    "key" : "No",
                    "value" : 0
                  },
                  {
                    "key" : "Yes",
                    "value" : "AutoFail"
                  },
                ]
            },
            {
              "calculated_score" : "0",
              "comments" : "",
              "selected_option" : "-",
              "question_text" : "Entered a full credit card number anywhere in the ticket or notes",
              "definition" : "Self explanatory",
              "option_scores" : [
                {
                  "key" : "-",
                  "value" : 0
                },
                {
                  "key" : "No",
                  "value" : 0
                },
                {
                  "key" : "Yes",
                  "value" : "AutoFail"
                },
              ]
          }
        ]
    }
]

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

  @ViewChild('videoElement')
  videoElement: ElementRef<HTMLVideoElement>;

  @ViewChild('waveform')
  waveformElement: ElementRef<HTMLDivElement>;

  @ViewChild('sentiment')
  set sentimentElement(v: ElementRef<HTMLElement>) {
    if (v) {
      this.sentimentChart.container(v.nativeElement).draw();
    }
  }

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
    public dialog: MatDialog
  ) {}

  data1 : any = data;
  ngOnInit(): void {
    this.sentimentChart.credits().enabled(false);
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
  }

  ngAfterViewInit(): void {
    this.openTab('Details');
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
    this.sentimentChart.dispose();
    this.sentimentChart = undefined;

    this.wave?.destroy();

    this.destroy$.next();
    this.destroy$.complete();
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

            Object.keys(this.interaction)
              .filter((x) => typeof this.interaction[x] !== 'object')
              .forEach((x) => {
                var field = x;
                sec = this.interaction[x];
                if (field === "call_recording_duration_secs"){
                  this.interactionDetails[x] = Math.floor(sec/60).toString().padStart(2, '0')+':'+Math.floor(sec%60).toString().padStart(2, '0');
                } else {
                  this.interactionDetails[x] = this.interaction[x];
                }
                if (field === "data_worker_name"){
                  this.agentMail = this.interaction[x];
                }
              
              });            
              if(this.interaction["qa_form"] != null){
                this.my_json = this.interaction["qa_form"];
                this.editFlag = false;
                this.agent_approval_status = this.interaction["agent_approval_status"];
                this.enableAccept = this.interaction["agent_approval_status"] ? false : true;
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
            this.isChat = interaction.interaction_type === 'Chat';
            this.cd.markForCheck();
          }),
          switchMap((interaction) => {
            // loading + no errors wrapper check
            if (!!interaction.data) {
              if (this.isChat) {
                return this.filterSystem
                  .getTranscript(interaction.data.call_recording_id)
                  .pipe(
                    tap((transcript) => {
                      this.chatTurns = transcript;
                    })
                  );
              } else {
                return this.media.getMediaUrls(interaction.data.call_recording_id)
                  .pipe(
                    tap((urls) => {
                      if (urls.audioUrl) {
                        this.audioUrls = urls.audioUrl;

                        if (urls.videoUrl != null && urls.videoUrl.length > 0) {
                          this.videoUrls = urls.videoUrl;
                        }
                        if(urls.datUrl)
                        {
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
                          this.waveformFlag = false;
                        }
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
                              if(transcript.metadata){
                                this.turns = transcript.turns_array;
                                if(transcript.metadata.speaker_names){
                                  this.channelOneTitle = transcript.metadata.speaker_names[0];
                                  this.channelTwoTitle = transcript.metadata.speaker_names[1];
                                }
                                const mappedSentiment =
                                  this.interaction.sentiment?.map((s) => {
                                    return [
                                      transcript.turns_array[s[0]]?.start_time || transcript.metadata.duration / 1000,
                                      s[1],
                                   ];
                                  }) || [];

                                this.sentimentChart
                                  .line(mappedSentiment)
                                  .normal()
                                  .stroke('2 #9ae6b4')
                                  .negativeStroke('2 #feb2b2');

                                this.sentimentChart.xScale(anychart.scales.linear());
                                (this.sentimentChart.xScale() as anychart.scales.Linear)
                                  .minimum(0)
                                  .maximum(transcript.metadata.duration / 1000);
                              }           
                            })
                          );
                      } else {
                        this.errorTranscript = true;
                        return of({ loading: true });
                      }
                    })
                );
              }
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

  public accordionSelected(_selectedPanes: AccordionItemComponent[]): void {
    this.cd.markForCheck();
    // console.log(this.selectedAccordions);
    // setTimeout(() => console.log(this.selectedAccordions));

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
      csvRows.push(([this.turns[index].source,relativeTime , this.turns[index].turn_index, this.turns[index].turn_text]).join(','));
      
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
    csvRows.push((['QA Ticket Number',this.my_json[this.my_json.length-1].qa_ticket_number]).join(',')); 
    csvRows.push((['Audit Time', this.my_json[this.my_json.length-1].audit_time]).join(','));
    csvRows.push('');
    csvRows.push('Parameters');
    for (let i = 0; i < this.my_json.length; i++) {
      csvRows.push((['Section Name', this.my_json[i].section_name]).join(','));
      csvRows.push((['Section Score', this.calculateSectionScore(i)]).join(','));
      csvRows.push((['Question', 'Selected Option', 'Score', 'Comments']).join(','));
      for (let j = 0; j < this.my_json[i].questions.length; j++) {
        csvRows.push(([this.my_json[i].questions[j].question_text, this.my_json[i].questions[j].selected_option, this.my_json[i].questions[j].calculated_score, this.my_json[i].questions[j].comments]).join(','));
      }
      csvRows.push('');    
    }
    csvRows.push((['QA Final Comments', this.my_json[this.my_json.length-1].qa_comments]).join(','));
    csvRows.push(''); 
    csvRows.push((['Total Score', this.assignScore()]).join(','));
    csvRows.push(''); 
    if(this.my_json[this.my_json.length-1].agent_comments != ''){
      csvRows.push((['Agent Comments', this.my_json[this.my_json.length-1].agent_comments]).join(','));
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

  public load_transcript : boolean = false;

  public process_transcript() : void {
    this.load_transcript = true;
    var temp = false;
    this.filterSystem.getOnDemandTranscript(this.interactionDetails.call_recording_timestamp, this.interactionDetails.call_recording_id)
    .subscribe((response)=>{
      console.log("response inside :", response);
      if(response["status"]){
        if(response["status"] == 'IN_PROGRESS'){  
          temp = true;
          document.getElementById("transcribe_message").innerHTML = "Trasncript is being generated. Please don't refresh this page.";
          this.refreshWebsite();
        }
      } 
      // if(!temp){
      //   console.log("Entered in else");
      //   document.getElementById("transcribe_message").innerHTML = "Error in triggering process transcript API";
      // }
      // else {
      //   console.log("Entered in else");
      //   document.getElementById("transcribe_message").innerHTML = response[Object.keys(response).find((key) => key.match(/_Error/))]
      // }
    }
    );
  }

  public refreshWebsite() : Observable<FilterSystem<FilterNames>> {
    const pollInterval = 15000; // 15 seconds
    const pollDuration = 120;
    var ElapsedTime = 0;
    var pollingSubscription : Subscription;

    pollingSubscription = interval(pollInterval)
    .pipe( 
      takeWhile(() => ElapsedTime < pollDuration)
    )
    .subscribe(() => {
      this.media.getMediaUrls(this.interactionDetails.call_recording_id)
      .subscribe(
        (response) => {
          ElapsedTime += pollInterval / 1000;

          if (response["transcriptUrl"]) {
            console.log("entered the transcriptUrl if block");
            this.router.routeReuseStrategy.shouldReuseRoute = () => false;
            this.router.onSameUrlNavigation = 'reload';
            this.router.navigate(['/interactions', this.interaction.call_recording_id], {queryParams: this.queryParams});
            pollingSubscription.unsubscribe();
          }

          if (ElapsedTime >= pollDuration) {
            document.getElementById("transcribe_message").innerHTML = "It seems to be taking a while. Please try after some time.";
          }
        },
        (error) => {
          console.error("Error refreshing website:", error);
        }
      );
    });
    return; 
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
              
    htmlMessage += "<tr><td>QA Ticket Number</td><td>"+this.my_json[this.my_json.length-1].qa_ticket_number+"</td></tr>"
    htmlMessage += "<tr><td>Audit Time</td><td>"+this.my_json[this.my_json.length-1].audit_time+"</td></tr>"
    htmlMessage += "</table><br>";

    htmlMessage += "<h3>Parameters</h3>";
    for (let i = 0; i < this.my_json.length; i++) {
      htmlMessage += "<p><h4>Section Name : "+this.my_json[i].section_name+"</h4></p>";
      htmlMessage += "<p><h4>Section Score : "+this.calculateSectionScore(i)+"</h4></p>";
      htmlMessage += "<table border = 1><tr><th>Question</th><th>Selected Option</th><th>Score</th><th>Comments</th></tr>";
      for (let j = 0; j < this.my_json[i].questions.length; j++) {
        htmlMessage += "<tr><td>"+this.my_json[i].questions[j].question_text+"</td><td>"+this.my_json[i].questions[j].selected_option+"</td><td>"+this.my_json[i].questions[j].calculated_score+"</td><td>"+this.my_json[i].questions[j].comments+"</td></tr>";
      }
      htmlMessage += "</table>";   
    }
    htmlMessage += "<br><h4>QA Final Comments : </h4>"+this.my_json[this.my_json.length-1].qa_comments;
    htmlMessage += "<br><h4>Total Score : "+ this.assignScore() + "</h4>";
    // htmlMessage += "<br><h5>Please acknowledge the score in the below link - </h5>";
    // htmlMessage += "<br><a href=\""+ window.location.href + "\">Click the link here<a></html>";
    return htmlMessage;
  }

  public openVideo() : void {
    
    window.open(this.videoUrls[0]);
  }

  public openTab(tabname: string) : void {
    var i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
    }
    tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
      tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    document.getElementById(tabname).style.display = "block";
    //evt.currentTarget.className += " active";
  }
  public submitQATicketNumber(ticket_number : string){
    this.my_json[this.my_json.length-1].qa_ticket_number = ticket_number;
  }
  public submitApprovalComment(agent_comment : string){
    this.my_json[this.my_json.length-1].agent_comments = agent_comment;
  }
  public submitQAFinalComment(qa_comment : string){
    this.my_json[this.my_json.length-1].qa_comments = qa_comment;
  }
  public submitComments(i: number, j : number, comment: string) : void {
    this.my_json[i].questions[j].comments = comment;
  }
  public setScore(evaluation : any, question : any, i : number, j : number) {
    document.getElementById("submit_message").innerHTML = "";
        if(question) {
          switch(evaluation){
            case "Yes":
              this.selectedValue = "Yes";
              this.questionScore = 0;
              for (let index = 0; index < question.length; index++) {
                if (question[index].key == "Yes") {
                  this.my_json[i].questions[j].calculated_score = question[index].value.toString();
                }
              }
              break;
    
            case "No":
              this.selectedValue = "No";
              this.questionScore = 0;
              for (let index = 0; index < question.length; index++) {
                if (question[index].key == "No") {
                  this.my_json[i].questions[j].calculated_score = question[index].value.toString();
                }
              }
              break;
    
            case "-":
              this.selectedValue = "-";
              this.questionScore = 0;
              for (let index = 0; index < question.length; index++) {
                if (question[index].key == "-") {
                  this.my_json[i].questions[j].calculated_score = question[index].value.toString();
                }
              }
              break;
              
            case "Unsure":
              this.selectedValue = "Unsure";
              this.questionScore = 0;
              for (let index = 0; index < question.length; index++) {
                if (question[index].key == "Unsure") {
                  this.my_json[i].questions[j].calculated_score = question[index].value.toString();
                }
              }
              break;
          }
        }
      this.my_json[i].questions[j].selected_option = evaluation;
  }
   
   
  public assignScore() : any {
    var temp = 100;
    var flag = false;
    for (let i = 0; i < this.my_json.length; i++) {
      for (let j = 0; j < this.my_json[i].questions.length; j++) {
        if (this.my_json[i].questions[j].calculated_score != "AutoFail") {
          var a = Number(this.my_json[i].questions[j].calculated_score);
          temp += a;
        } else {
          flag = true;
        }
      }
    }
    if(flag == false) {
      this.my_json[this.my_json.length-1].qa_overall_score = temp;
      this.is_autofail = false;
      return temp;
    } else {
      this.my_json[this.my_json.length-1].qa_overall_score = 0;
      this.is_autofail = true;
      return 0;
    }
  }

  public calculateSectionScore(i : number) : any {
    if (this.my_json[i].section_name == "Professional Conduct") {
      for (let index = 0; index < this.my_json[i].questions.length; index++) {
        if (this.my_json[i].questions[index].calculated_score != "AutoFail") {
          this.my_json[i].section_score = "Pass";
        } else {
          this.my_json[i].section_score = "Fail";
          break;
        }
      }
      return this.my_json[i].section_score;
    }
    else {
      var tempo = Number(this.my_json[i].section_score);
      for (let j = 0; j < this.my_json[i].questions.length; j++) {
        if(this.my_json[i].questions[j].calculated_score != "AutoFail"){
          var b = Number(this.my_json[i].questions[j].calculated_score);
          tempo += b;
        } 
        
      }
      return tempo;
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
    this.my_json[this.my_json.length-1].audit_time = Math.floor(hours).toString().padStart(2, '0') + ":" + Math.floor(minutes).toString().padStart(2, '0') + ":" + Math.floor(seconds).toString().padStart(2, '0'); 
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

  public submitForm() : void {
    this.fill_blank_values = false;
    for (let i = 0; i < this.my_json.length; i++) {
      for (let j = 0; j < this.my_json[i].questions.length; j++) {
        if (this.my_json[i].questions[j].selected_option === "-") {
          // console.log("blank value");
          this.fill_blank_values = true;
          break;
        } 
      }
    }
    if (this.fill_blank_values == true) {
      document.getElementById("submit_message").innerHTML = "Fill all the values";
    } 
    else{
      if(this.pause_button_flag){
        this.pauseStopwatch();
      }
      this.stopStopwatch();
      var htmlMessage = this.createMailMessage();
      htmlMessage += "<br><h4>Please acknowledge the score in the below link - </h4>";
      htmlMessage += "<a href=\""+ window.location.href + "\">Click the link here<a></html>";
      var subject = "QA Audit : "+this.interaction.call_recording_id;
      var request = {
        "data": this.my_json,
        "approval_status": null,
        "qa_overall_score": this.assignScore().toString()
      }
    this.filterSystem.updateQaFormJson(this.interaction.call_recording_id, request, htmlMessage);
    this.filterSystem.sendEmail(this.auth.getUserName()+","+this.agentMail, subject, htmlMessage);
      alert("Form submitted and Mail sent successfully");
    }
    
    
  }

  openDialog(statusEvent): void {
    const dialogRef = this.dialog.open(DialogOverview, {
      data: { interactionId: this.interaction.call_recording_id, status: statusEvent, comment: this.my_json[this.my_json.length-1].agent_comments, htmlMessage: this.createMailMessage(), recipientList : this.agentMail+","+this.interaction['qa_email']},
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
    this.filterSystem.sendEmail(this.data.recipientList, subject, htmlMessage);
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
