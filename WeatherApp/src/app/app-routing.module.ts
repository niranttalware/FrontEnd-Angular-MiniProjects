import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
 
  {
    path: 'weather', 
    loadChildren: () => import('./weather/weather.module').then(m => m.WeatherModule)         //lazy loading
  },
  { path: '', redirectTo: '/weather', pathMatch: 'full', },   //redirected to weather on load
  { path: '**', redirectTo: '/weather' }    //handle the unknown routes & redirect to weather
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
