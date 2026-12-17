import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { PublicLayoutComponent } from './layout/public-layout.component';
import { HomeComponent } from './home/home.component';
import { AboutComponent } from './about/about.component';

const routes: Routes = [{
  path: '', component: PublicLayoutComponent,
  children: [
    { path: '', component: HomeComponent },
    { path: 'about', component: AboutComponent }
  ]
}];

@NgModule({
  declarations: [PublicLayoutComponent, HomeComponent, AboutComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class PublicModule {}
