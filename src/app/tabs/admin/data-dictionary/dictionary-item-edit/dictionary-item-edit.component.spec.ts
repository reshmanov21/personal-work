import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DictionaryItemEditComponent } from './dictionary-item-edit.component';

describe('DictionaryItemEditComponent', () => {
  let component: DictionaryItemEditComponent;
  let fixture: ComponentFixture<DictionaryItemEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DictionaryItemEditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DictionaryItemEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
