  import { NgModule } from '@angular/core';
  import { BrowserModule } from '@angular/platform-browser';
  import { HttpClientModule, provideHttpClient, withFetch } from '@angular/common/http';
  import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
  import { MatCardModule } from '@angular/material/card';
  import { RouterModule } from '@angular/router';
  import { MatDialogModule } from '@angular/material/dialog';
  import { MatButtonModule } from '@angular/material/button'; 
  import { MatInputModule } from '@angular/material/input';
  import { AppComponent } from './app.component';
  // import { WeatherDetailsComponent } from './weather/weather-details/weather-details.component';
  import { AppRoutingModule } from './app-routing.module';

  @NgModule({
    declarations: [
      AppComponent,
      // WeatherDetailsComponent
    ],
    imports: [
    BrowserModule,
    HttpClientModule,
    BrowserAnimationsModule,
    MatCardModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    AppRoutingModule,
    RouterModule.forRoot([]),
],
    providers: [
      provideHttpClient(withFetch()) // Enable fetch
    ],
    bootstrap: [AppComponent]
  })
  export class AppModule { }
