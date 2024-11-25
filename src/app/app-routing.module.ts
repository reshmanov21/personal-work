import { BlockAnalyticsGuard } from './guards/analytics.guard';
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
import { TransfersComponent } from './tabs/transfers/transfers.component';
import { RoleGuard } from './guards/role.guard';
import { NavigateGuard } from './guards/navigate.guard';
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
  faLineChart,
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
import { ErrorComponent } from './tabs/error/error.component';
import { AnalyticsDashboardComponent } from './tabs/analytics-dashboard/analytics-dashboard.component';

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
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { role: ['admin', 'developer', 'viewer', 'supervisor'] },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'workspace',
    component: WorkspaceComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { menu_icon: faTh, role: ['admin', 'developer'] },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faHome, role: ['admin', 'developer', 'viewer', 'supervisor']  },
  },
  {
    path: 'interactions',
    component: InteractionsComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faComments, role: ['admin', 'developer', 'viewer', 'supervisor'] },
  },
  {
    path: 'interactions/:id',
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    component: InteractionViewComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { role: ['admin', 'developer', 'viewer', 'supervisor', 'agent'] },
  },
  // {
  //   path: 'timelines',
  //   component: TimelinesComponent,
  //   canActivate: [RoleGuard, BlockAnalyticsGuard],
  //   resolve: {
  //     filterSystem: InteractionFilterSystemService,
  //   },
  //   data: { menu_icon: faChartBar, role: ['admin', 'developer', 'viewer', 'supervisor'] },
  // },
  {
    path: 'bi',
    pathMatch: 'full',
    redirectTo: 'bi/simple',
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { menu_icon: faLightbulb, menu_name: 'Business Intelligence' , role: ['admin', 'developer', 'viewer', 'supervisor']},
  },
  {
    path: 'bi/simple',
    component: BiSimpleViewComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { menu_name: 'Basic View', menu_group: 'bi' , role: ['admin', 'developer', 'viewer', 'supervisor']},
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'bi/advanced',
    component: BiAdvancedViewComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { menu_name: 'Advanced View', menu_group: 'bi', role: ['admin', 'developer', 'viewer', 'supervisor'] },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  // {
  //   path: 'transfers',
  //   component: TransfersComponent,
  //   canActivate: [RoleGuard, BlockAnalyticsGuard],
  //   resolve: {
  //     filterSystem: InteractionFilterSystemService,
  //   },
  //   data: { menu_icon: faRandom, role: ['admin', 'developer', 'viewer', 'supervisor'] },
  // },
  // {
  //   path: 'automation',
  //   pathMatch: 'full',
  //   canActivate: [RoleGuard, BlockAnalyticsGuard],
  //   redirectTo: 'automation/exports',
  //   data: { menu_icon: faMagic , role: ['admin', 'developer', 'viewer', 'supervisor']},
  // },
  {
    path: 'automation/exports',
    component: ExportsComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    resolve: {
      filterSystem: InteractionFilterSystemService,
      filterExports: ExportFiltersResolver,
    },
    data: { menu_name: 'Exports', menu_group: 'automation', role: ['admin', 'developer', 'viewer', 'supervisor'] },
  },
  {
    path: 'admin',
    pathMatch: 'full',
    redirectTo: 'admin/sessions',
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { menu_icon: faCog, role: ['admin', 'developer'] },
  },
  {
    path: 'admin/sessions',
    component: SessionsComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { role: ['admin', 'developer'], menu_name: 'Sessions', menu_group: 'admin' },
    resolve: {
      filterSystem: AdminFilterSystemService,
    },
  },
  {
    path: 'admin/data-dictionary',
    component: DataDictionaryComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { role: ['admin', 'developer'], menu_name: 'Data Dictionary', menu_group: 'admin' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'admin/ingestion',
    component: IngestionComponent,
    canActivate: [RoleGuard, BlockAnalyticsGuard],
    data: { role: ['admin', 'developer'], menu_name: 'Ingestion', menu_group: 'admin' },
    resolve: {
      filterSystem: AdminFilterSystemService,
    },
  },
  {
    path: 'analytics-dashboard',
    component: AnalyticsDashboardComponent,
    canActivate: [RoleGuard],
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
    data: { menu_icon: faLineChart, role: ['admin', 'developer', 'viewer', 'supervisor']  },
  },
  {
    path: 'access-denied',
    component: ErrorComponent,
    canActivate: [RoleGuard],
    data: { role: ['admin', 'developer', 'viewer', 'supervisor', 'agent'] },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  { 
    path: '**', 
    // redirectTo: 'dashboard',
    canActivate: [NavigateGuard]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
