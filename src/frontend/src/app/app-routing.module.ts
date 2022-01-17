import { Injectable, NgModule } from '@angular/core';
import {
  Routes,
  RouterModule,
  Resolve,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';
import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { TimelinesComponent } from './tabs/timelines/timelines.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { WorkspaceComponent } from './tabs/workspace/workspace.component';
import { ChartDesignerComponent } from './tabs/chart-designer/chart-designer.component';
import { TransfersComponent } from './tabs/transfers/transfers.component';
import { RoleGuard } from './guards/role.guard';
import { CodeframeComponent } from './codeframe/codeframe.component';
import { DataDictionaryComponent } from './tabs/admin/data-dictionary/data-dictionary.component';
import { SessionsComponent } from './tabs/admin/sessions/sessions.component';
import { AdminFilterSystemService } from './services/admin-filter-system.service';
import { InteractionFilterSystemService } from './services/interaction-filter-system.service';
import { ExportsComponent } from './tabs/automation/exports/exports.component';
import {
  faChartBar,
  faCog,
  faCropAlt,
  faHome,
  faMagic,
  faRandom,
  faSwatchbook,
  faTh,
} from '@fortawesome/free-solid-svg-icons';
import { faComments, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { BiSimpleViewComponent } from './tabs/business-intelligence/bi-simple-view/bi-simple-view.component';
import { BiAdvancedViewComponent } from './tabs/business-intelligence/bi-advanced-view/bi-advanced-view.component';
import { Observable, zip } from 'rxjs';
import { PreferencesComponent } from './tabs/preferences/preferences.component';
import { IngestionComponent } from './tabs/admin/ingestion/ingestion.component';

@Injectable({
  providedIn: 'root',
})
export class ExportFiltersResolver implements Resolve<unknown> {
  constructor(private filterSystem: InteractionFilterSystemService) {}

  resolve(): Observable<unknown> {
    return zip(this.filterSystem.getExportFilterLists(), this.filterSystem.loadExports());
  }
}

export const routes: Routes = [
  {
    path: 'preferences',
    component: PreferencesComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'workspace',
    component: WorkspaceComponent,
    canActivate: [RoleGuard],
    data: { menu_icon: faTh, role: 'acme::account:acme::product:cca::role:admin' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faHome },
  },
  {
    path: 'interactions',
    component: InteractionsComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faComments },
  },
  {
    path: 'interactions/:id',
    component: InteractionViewComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'timelines',
    component: TimelinesComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faChartBar },
  },
  {
    path: 'bi',
    pathMatch: 'full',
    redirectTo: 'bi/simple',
    data: { menu_icon: faLightbulb, menu_name: 'Business Intelligence' },
  },
  {
    path: 'bi/simple',
    component: BiSimpleViewComponent,
    data: { menu_name: 'Basic View', menu_group: 'bi' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'bi/advanced',
    component: BiAdvancedViewComponent,
    data: { menu_name: 'Advanced View', menu_group: 'bi' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'transfers',
    component: TransfersComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faRandom },
  },
  {
    path: 'codeframe',
    component: CodeframeComponent,
    canActivate: [RoleGuard],
    data: { menu_icon: faCropAlt, role: 'acme::account:acme::product:cca::role:admin' },
  },
  {
    path: 'designer',
    component: ChartDesignerComponent,
    canActivate: [RoleGuard],
    data: {
      menu_icon: faSwatchbook,
      menu_name: 'Chart Designer',
      role: 'acme::account:acme::product:cca::role:admin',
    },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'automation',
    pathMatch: 'full',
    redirectTo: 'automation/exports',
    data: { menu_icon: faMagic },
  },
  {
    path: 'automation/exports',
    component: ExportsComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
      filterExports: ExportFiltersResolver,
    },
    data: { menu_name: 'Exports', menu_group: 'automation' },
  },
  {
    path: 'admin',
    pathMatch: 'full',
    redirectTo: 'admin/sessions',
    canActivate: [RoleGuard],
    data: { menu_icon: faCog, role: 'acme::account:acme::product:cca::role:admin' },
  },
  {
    path: 'admin/sessions',
    component: SessionsComponent,
    canActivate: [RoleGuard],
    data: { role: 'acme::account:acme::product:cca::role:admin', menu_name: 'Sessions', menu_group: 'admin' },
    resolve: {
      filterSystem: AdminFilterSystemService,
    },
  },
  {
    path: 'admin/data-dictionary',
    component: DataDictionaryComponent,
    canActivate: [RoleGuard],
    data: { role: 'acme::account:acme::product:cca::role:admin', menu_name: 'Data Dictionary', menu_group: 'admin' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'admin/ingestion',
    component: IngestionComponent,
    canActivate: [RoleGuard],
    data: { role: 'acme::account:acme::product:cca::role:admin', menu_name: 'Ingestion', menu_group: 'admin' },
    resolve: {
      filterSystem: AdminFilterSystemService,
    },
  },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
