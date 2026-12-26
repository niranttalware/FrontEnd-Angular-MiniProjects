import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { Observable, catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { WeatherDataService } from '../../Services/weather-data.service';
import { City } from '../../Services/weather.models';

interface SearchResult {
  cities: City[];
  message?: string;
}

@Component({
  selector: 'app-city-search',
  templateUrl: './city-search.component.html',
  styleUrl: './city-search.component.css'
})
export class CitySearchComponent {
  @Output() citySelected = new EventEmitter<City>();

  search = new FormControl<string | City>('', { nonNullable: true });

  result$: Observable<SearchResult> = this.search.valueChanges.pipe(
    map(value => (typeof value === 'string' ? value.trim() : '')),    // value is a City after selecting one
    debounceTime(300),                                                // wait until the user stops typing
    distinctUntilChanged(),
    switchMap(text => (text.length < 2 ? of({ cities: [] }) : this.findCities(text)))
  );

  constructor(private weatherDataService: WeatherDataService) {}

  selectCity(event: MatAutocompleteSelectedEvent) {
    this.citySelected.emit(event.option.value);
    this.search.setValue('');
  }

  displayCity(city: City | string): string {
    return typeof city === 'string' ? city : city?.name ?? '';
  }

  private findCities(text: string): Observable<SearchResult> {
    return this.weatherDataService.searchCities(text).pipe(
      map(cities => (cities.length ? { cities } : { cities, message: `No city found for "${text}"` })),
      catchError(() => of({ cities: [], message: 'Search is not available right now' })),
      startWith({ cities: [], message: 'Searching...' })
    );
  }
}
