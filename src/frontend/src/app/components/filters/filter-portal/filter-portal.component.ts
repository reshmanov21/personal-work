import {
  Component,
  OnInit,
  ElementRef,
  Input,
  ComponentFactoryResolver,
  Injector,
  ApplicationRef,
  Output,
  EventEmitter,
  HostBinding,
} from '@angular/core';

import { DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-filter-portal',
  template: `
    <button
      class="px-2 outline-none flex items-center justify-center md:invisible md:group-hover:visible text-gray-600 md:text-gray-400 hover:text-gray-500 active:text-gray-600 text-xs"
      (click)="removeFilter()"
      [attr.data-qa]="'filters.toolbar.remove.' + name"
    >
      <fa-icon [icon]="faTimes" [fixedWidth]="true"></fa-icon>
    </button>
  `,
  styles: [
    `
      :host {
        height: 100%;
        display: flex;
        align-items: stretch;
        flex-direction: row-reverse;
      }
    `,
  ],
})
export class FilterPortalComponent implements OnInit {
  faTimes = faTimes;

  private _outlet: PortalOutlet;
  private _filterInstance: BaseFilterComponentSpec;

  @Input()
  public name: string;

  @Input()
  public createComponentFunction: (portal: PortalOutlet) => BaseFilterComponentSpec;

  @Output()
  public filterRemoved = new EventEmitter();

  @HostBinding('class.group')
  groupClass = true;

  constructor(
    private element: ElementRef,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  ngOnInit(): void {
    this._outlet = new DomPortalOutlet(
      this.element.nativeElement,
      this.componentFactoryResolver,
      this.appRef,
      this.injector
    );

    this._filterInstance = this.createComponentFunction(this._outlet);
  }

  public openPopup(): void {
    this._filterInstance?.openPopup();
  }

  public removeFilter(): void {
    this._filterInstance.clearFilters();

    this.filterRemoved.emit();
    this._outlet.dispose();
  }
}
