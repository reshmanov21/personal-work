import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupsFilterComponent } from './groups-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('GroupsFilterComponent', () => {
  let component: GroupsFilterComponent;
  let fixture: ComponentFixture<GroupsFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [GroupsFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
