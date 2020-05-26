import { BusinessIntelligenceComponent } from './business-intelligence.component';
import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { BiSimpleViewComponent } from './bi-simple-view/bi-simple-view.component';
import { BiAdvancedViewComponent } from './bi-advanced-view/bi-advanced-view.component';
import { ToggleComponent } from 'src/app/components/toggle/toggle.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReplacePipe } from 'src/app/pipes/replace.pipe';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

describe('BusinessIntelligenceComponent', () => {
  let component: BusinessIntelligenceComponent;
  let fixture: ComponentFixture<BusinessIntelligenceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        BusinessIntelligenceComponent,
        BiSimpleViewComponent,
        BiAdvancedViewComponent,
        ToggleComponent,
        ReplacePipe,
      ],
      imports: [HttpClientTestingModule, FormsModule, RouterTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessIntelligenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
