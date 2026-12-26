import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { POPULAR_CITIES, WeatherDataService } from '../../Services/weather-data.service';
import { City, CityTemperature, HourForecast, WeatherData } from '../../Services/weather.models';
import { WeatherDetailsComponent } from '../weather-details/weather-details.component';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  weatherData: WeatherData | null = null;         //variable to hold the weather data
  selectedDay = 0;                                //index of the day whose hours are shown
  popularCities: CityTemperature[] = POPULAR_CITIES.map(city => ({ city }));

  private subscriptions = new Subscription();

  constructor(public weatherDataService: WeatherDataService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.subscriptions.add(this.weatherDataService.weatherData$.subscribe(data => {
      this.weatherData = data;
      this.selectedDay = 0;
    }));

    this.reload();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  selectCity(city: City): void {
    this.weatherDataService.ShareWeatherData(city);
  }

  reload(): void {
    this.weatherDataService.ShareWeatherData();
    this.subscriptions.add(this.weatherDataService.getPopularCities().subscribe({
      next: cities => (this.popularCities = cities),
      error: err => console.error('Error fetching popular cities', err),    // the cities stay usable without temperatures
    }));
  }

  // Today shows the next 24 hours, so it is never almost empty in the evening
  get hours(): HourForecast[] {
    if (!this.weatherData) return [];
    return this.selectedDay === 0 ? this.weatherData.next24Hours : this.weatherData.days[this.selectedDay].hours;
  }

  isSelectedCity(city: City): boolean {
    const selected = this.weatherData?.city;
    return selected?.name === city.name && selected.region === city.region;
  }

  openDialog(hour: HourForecast): void {            //function to open dialog with weather details
    this.dialog.open(WeatherDetailsComponent, { data: hour, width: '360px' });
  }
}
