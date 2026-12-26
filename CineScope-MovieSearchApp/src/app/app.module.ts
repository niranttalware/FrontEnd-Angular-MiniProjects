import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { MovieSearchComponent } from './movie-search/movie-search.component';

@NgModule({
  declarations: [AppComponent, MovieSearchComponent],
  imports: [BrowserModule, FormsModule],
  providers: [provideHttpClient(withFetch()), provideClientHydration(withEventReplay())],
  bootstrap: [AppComponent],
})
export class AppModule {}
