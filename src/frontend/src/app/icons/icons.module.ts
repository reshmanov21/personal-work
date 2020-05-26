import { NgModule } from '@angular/core';

import { FeatherModule } from 'angular-feather';
import { ChevronLeft, ChevronRight, ChevronsLeft } from 'angular-feather/icons';

// Select some icons (use an object, not an array)
const icons = {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft
};

@NgModule({
  imports: [FeatherModule.pick(icons)],
  exports: [FeatherModule]
})
export class IconsModule {}
