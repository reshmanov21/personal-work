import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';
import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { BusinessIntelligenceComponent } from './tabs/business-intelligence/business-intelligence.component';
import { TimelinesComponent } from './tabs/timelines/timelines.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { ErrorComponent } from './layout/error/error.component';
import { WorkspaceComponent } from './tabs/workspace/workspace.component';
import { ChartDesignerComponent } from './tabs/chart-designer/chart-designer.component';
import { TransfersComponent } from './tabs/transfers/transfers.component';
import { FeatureFlagGuard } from './guards/feature-flag.guard';

const routes: Routes = [
  { path: 'interactions', component: InteractionsComponent },
  { path: 'interactions/:id', component: InteractionViewComponent },
  { path: 'timelines', component: TimelinesComponent },
  {
    path: 'business-intelligence',
    component: BusinessIntelligenceComponent,
  },
  { path: 'workspace', component: WorkspaceComponent },
  { path: 'transfers', component: TransfersComponent },
  {
    path: 'designer',
    component: ChartDesignerComponent,
    canActivate: [FeatureFlagGuard],
    data: { flag: 'insiders.chart_designer' },
  },
  { path: 'error', component: ErrorComponent },
  { path: '**', component: DashboardComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
