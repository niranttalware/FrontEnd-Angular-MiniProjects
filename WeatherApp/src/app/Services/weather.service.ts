import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WeatherDataService } from './weather-data.service'; 

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  constructor(private weatherDataService: WeatherDataService) { }

  getWeatherData(): Observable<any> {                     //fetch weather data from API
    return this.weatherDataService.getWeatherData();
  }

  ShareWeatherData() {                      //call method to share the weather data
    this.weatherDataService.ShareWeatherData();           
  }
}
