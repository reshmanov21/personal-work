import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';
import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { BusinessIntelligenceComponent } from './tabs/business-intelligence/business-intelligence.component';
import { FrequentContactsComponent } from './tabs/frequent-contacts/frequent-contacts.component';
import { TimelinesComponent } from './tabs/timelines/timelines.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { ErrorComponent } from './layout/error/error.component';
import { WorkspaceComponent } from './tabs/workspace/workspace.component';
import { ChartDesignerComponent } from './tabs/chart-designer/chart-designer.component';

const routes: Routes = [
  { path: 'interactions', component: InteractionsComponent },
  { path: 'interactions/:id', component: InteractionViewComponent },
  { path: 'timelines', component: TimelinesComponent },
  {
    path: 'business-intelligence',
    component: BusinessIntelligenceComponent,
  },
  { path: 'frequent-contacts', component: FrequentContactsComponent },
  { path: 'workspace', component: WorkspaceComponent },
  { path: 'designer', component: ChartDesignerComponent },
  { path: 'error', component: ErrorComponent },
  { path: '**', component: DashboardComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
