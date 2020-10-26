import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';
import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { BusinessIntelligenceComponent } from './tabs/business-intelligence/business-intelligence.component';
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

const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'interactions',
    component: InteractionsComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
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
  },
  {
    path: 'business-intelligence',
    component: BusinessIntelligenceComponent,
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'workspace',
    component: WorkspaceComponent,
    canActivate: [RoleGuard],
    data: { role: 'flags.insiders.workspace' },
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
  },
  {
    path: 'designer',
    component: ChartDesignerComponent,
    canActivate: [RoleGuard],
    data: { role: 'flags.insiders.chart_designer' },
    resolve: {
      filterSystem: InteractionFilterSystemService,
    },
  },
  {
    path: 'codeframe',
    component: CodeframeComponent,
    canActivate: [RoleGuard],
    data: { role: 'codeframe' },
  },
  {
    path: 'admin',
    pathMatch: 'full',
    redirectTo: 'admin/sessions',
    canActivate: [RoleGuard],
    data: { role: 'admin' },
  },
  {
    path: 'admin/sessions',
    component: SessionsComponent,
    canActivate: [RoleGuard],
    data: { no_scroll: true, role: 'admin' },
    resolve: {
      filterSystem: AdminFilterSystemService,
    },
  },
  {
    path: 'admin/data-dictionary',
    component: DataDictionaryComponent,
    canActivate: [RoleGuard],
    data: { no_scroll: true, role: 'admin' },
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
