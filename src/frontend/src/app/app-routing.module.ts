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

const routes: Routes = [
  { path: 'interactions', component: InteractionsComponent },
  { path: 'interactions/:id', component: InteractionViewComponent },
  { path: 'timelines', component: TimelinesComponent },
  {
    path: 'business-intelligence',
    component: BusinessIntelligenceComponent,
  },
  {
    path: 'workspace',
    component: WorkspaceComponent,
    canActivate: [RoleGuard],
    data: { role: 'flags.insiders.workspace' },
  },
  { path: 'transfers', component: TransfersComponent },
  {
    path: 'designer',
    component: ChartDesignerComponent,
    canActivate: [RoleGuard],
    data: { role: 'flags.insiders.chart_designer' },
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
    redirectTo: 'admin/data-dictionary',
    canActivate: [RoleGuard],
    data: { role: 'admin' },
  },
  {
    path: 'admin/data-dictionary',
    component: DataDictionaryComponent,
    canActivate: [RoleGuard],
    data: { role: 'admin' },
  },
  { path: '**', component: DashboardComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
