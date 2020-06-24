import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';
import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { BusinessIntelligenceComponent } from './tabs/business-intelligence/business-intelligence.component';
import { FrequentContactsComponent } from './tabs/frequent-contacts/frequent-contacts.component';
import { TimelinesComponent } from './tabs/timelines/timelines.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { AuthGuard } from './guards/auth.guard';
import { LoginComponent } from './layout/login/login.component';

const routes: Routes = [
  { path: 'interactions', component: InteractionsComponent, canActivate: [AuthGuard] },
  { path: 'interactions/:id', component: InteractionViewComponent, canActivate: [AuthGuard] },
  { path: 'timelines', component: TimelinesComponent, canActivate: [AuthGuard] },
  {
    path: 'business-intelligence',
    component: BusinessIntelligenceComponent,
    canActivate: [AuthGuard],
  },
  { path: 'frequent-contacts', component: FrequentContactsComponent, canActivate: [AuthGuard] },
  { path: 'login', component: LoginComponent },
  { path: '**', component: DashboardComponent, canActivate: [AuthGuard] },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
