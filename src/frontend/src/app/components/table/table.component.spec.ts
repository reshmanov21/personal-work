import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SortableTableComponent } from './sortable-table.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('SortableTableComponent', () => {
  let component: SortableTableComponent;
  let fixture: ComponentFixture<SortableTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SortableTableComponent],
      imports: [FontAwesomeModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SortableTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
