import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InteractionViewComponent } from './interaction-view.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MomentModule } from 'ngx-moment';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { AccordionComponent } from 'src/app/components/accordion/accordion.component';
import { AccordionItemComponent } from 'src/app/components/accordion-item/accordion-item.component';
import { AlertComponent } from 'src/app/components/alert/alert.component';

describe('InteractionViewComponent', () => {
  let component: InteractionViewComponent;
  let fixture: ComponentFixture<InteractionViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: 'BASE_URL', useValue: 'test123' }],
      declarations: [
        AlertComponent,
        AccordionComponent,
        AccordionItemComponent,
        InteractionViewComponent,
        DurationToTimePipe,
      ],
      imports: [RouterTestingModule, HttpClientTestingModule, MomentModule, FontAwesomeModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InteractionViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
