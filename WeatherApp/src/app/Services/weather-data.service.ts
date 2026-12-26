import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, EMPTY, Observable, Subscription, map } from 'rxjs';
import { City, CityTemperature, Condition, CurrentWeather, HourForecast, WeatherData } from './weather.models';

// Cities shown in the "Popular cities" panel. The first one opens by default.
export const POPULAR_CITIES: City[] = [
  { name: 'Mumbai', region: 'Maharashtra, India', latitude: 19.07283, longitude: 72.88261 },
  { name: 'Delhi', region: 'Delhi, India', latitude: 28.65195, longitude: 77.23149 },
  { name: 'Bengaluru', region: 'Karnataka, India', latitude: 12.97194, longitude: 77.59369 },
  { name: 'Chennai', region: 'Tamil Nadu, India', latitude: 13.08784, longitude: 80.27847 },
  { name: 'Kolkata', region: 'West Bengal, India', latitude: 22.56263, longitude: 88.36304 },
  { name: 'Hyderabad', region: 'Telangana, India', latitude: 17.38405, longitude: 78.45636 },
  { name: 'London', region: 'England, United Kingdom', latitude: 51.50853, longitude: -0.12574 },
  { name: 'New York', region: 'New York, United States', latitude: 40.71427, longitude: -74.00597 },
];

const SAVED_CITY_KEY = 'weather-city';

@Injectable({
  providedIn: 'root',
})
export class WeatherDataService {
  private forecastUrl = 'https://api.open-meteo.com/v1/forecast';               // free, no API key needed
  private searchUrl = 'https://geocoding-api.open-meteo.com/v1/search';

  private weatherDataSource = new BehaviorSubject<WeatherData | null>(null);    //use subject to hold the weather data
  weatherData$ = this.weatherDataSource.asObservable();

  private loadingSource = new BehaviorSubject<boolean>(true);
  loading$ = this.loadingSource.asObservable();

  private errorSource = new BehaviorSubject<string | null>(null);               //message when the last request failed
  error$ = this.errorSource.asObservable();

  private isBrowser: boolean;
  private request?: Subscription;
  private city: City;

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.city = this.readSavedCity() ?? POPULAR_CITIES[0];
  }

  // Fetch the weather of a city and share it. Without a city, the current one is loaded again.
  ShareWeatherData(city: City = this.city) {
    // Skip on the server: a prerendered page would contain an old forecast for the wrong city
    if (!this.isBrowser) return;

    this.city = city;
    this.errorSource.next(null);
    this.loadingSource.next(true);
    this.request?.unsubscribe();            // ignore a slower response for the previous city
    this.request = this.getWeatherData(city).subscribe({
      next: data => {
        this.weatherDataSource.next(data);
        this.loadingSource.next(false);
        this.saveCity(city);
      },
      error: err => {
        console.error('Error fetching weather data', err);
        this.loadingSource.next(false);
        this.errorSource.next(`Could not load the weather for ${city.name}. Check your internet connection.`);
      },
    });
  }

  getWeatherData(city: City = this.city): Observable<WeatherData> {
    const params = {
      latitude: city.latitude,
      longitude: city.longitude,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,is_day',
      hourly: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,pressure_msl,surface_pressure,wind_speed_10m,weather_code,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
      timezone: 'auto',
      forecast_days: 5,
      temporal_resolution: 'hourly_3',      // one entry for every 3 hours
    };
    return this.http.get<any>(this.forecastUrl, { params }).pipe(map(response => this.toWeatherData(city, response)));
  }

  searchCities(name: string): Observable<City[]> {
    return this.http.get<any>(this.searchUrl, { params: { name, count: 6, language: 'en' } }).pipe(
      map(response => (response.results ?? []).map((result: any) => ({
        name: result.name,
        region: [result.admin1, result.country].filter(Boolean).join(', '),
        latitude: result.latitude,
        longitude: result.longitude,
      })))
    );
  }

  getPopularCities(): Observable<CityTemperature[]> {
    if (!this.isBrowser) return EMPTY;

    const params = {
      latitude: POPULAR_CITIES.map(city => city.latitude).join(),
      longitude: POPULAR_CITIES.map(city => city.longitude).join(),
      current: 'temperature_2m,weather_code,is_day',
    };
    return this.http.get<any[]>(this.forecastUrl, { params }).pipe(
      map(responses => responses.map(({ current }, i) => ({
        city: POPULAR_CITIES[i],
        temperature: current.temperature_2m,
        condition: this.toCondition(current.weather_code, current.is_day),
      })))
    );
  }

  // Convert the API response (one array per value) to objects for the components
  private toWeatherData(city: City, { current, hourly, daily }: any): WeatherData {
    const hours: HourForecast[] = hourly.time.map((time: string, i: number) => {
      const day = daily.time.indexOf(time.slice(0, 10));
      return {
        time,
        temperature: hourly.temperature_2m[i],
        feelsLike: hourly.apparent_temperature[i],
        humidity: hourly.relative_humidity_2m[i],
        wind: hourly.wind_speed_10m[i],
        rainChance: hourly.precipitation_probability[i] ?? 0,
        seaLevelPressure: hourly.pressure_msl[i],
        groundLevelPressure: hourly.surface_pressure[i],
        minTemperature: daily.temperature_2m_min[day],
        maxTemperature: daily.temperature_2m_max[day],
        condition: this.toCondition(hourly.weather_code[i], hourly.is_day[i]),
      };
    });

    return {
      city,
      current: {
        time: current.time,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        pressure: current.pressure_msl,
        condition: this.toCondition(current.weather_code, current.is_day),
        theme: this.toTheme(current.weather_code, current.is_day),
      },
      days: daily.time.map((date: string, i: number) => ({
        date,
        min: daily.temperature_2m_min[i],
        max: daily.temperature_2m_max[i],
        rainChance: daily.precipitation_probability_max[i] ?? 0,
        uvIndex: daily.uv_index_max[i],
        sunrise: daily.sunrise[i],
        sunset: daily.sunset[i],
        condition: this.toCondition(daily.weather_code[i], 1),
        hours: hours.filter(hour => hour.time.startsWith(date)),
      })),
      next24Hours: hours.filter(hour => hour.time > current.time).slice(0, 8),
    };
  }

  // Convert a WMO weather code to a description and icon
  private toCondition(code: number, isDay: number): Condition {
    if (code === 0) return { description: 'Clear sky', icon: isDay ? 'sun' : 'moon' };
    if (code === 1) return { description: 'Mainly clear', icon: isDay ? 'partly-day' : 'partly-night' };
    if (code === 2) return { description: 'Partly cloudy', icon: isDay ? 'partly-day' : 'partly-night' };
    if (code === 3) return { description: 'Overcast', icon: 'cloud' };
    if (code <= 48) return { description: 'Fog', icon: 'fog' };
    if (code <= 57) return { description: 'Drizzle', icon: 'rain' };
    if (code <= 67) return { description: 'Rain', icon: 'rain' };
    if (code <= 77) return { description: 'Snow', icon: 'snow' };
    if (code <= 82) return { description: 'Rain showers', icon: 'rain' };
    if (code <= 86) return { description: 'Snow showers', icon: 'snow' };
    return { description: 'Thunderstorm', icon: 'thunder' };
  }

  private toTheme(code: number, isDay: number): CurrentWeather['theme'] {
    if (!isDay) return 'night';
    if (code <= 1) return 'clear';
    return code <= 48 ? 'cloudy' : 'rainy';
  }

  // Remember the last city. Storage can be blocked by the browser, the app works without it.
  private readSavedCity(): City | null {
    if (!this.isBrowser) return null;
    try {
      const city = JSON.parse(localStorage.getItem(SAVED_CITY_KEY) ?? 'null');
      return city?.name && Number.isFinite(city.latitude) && Number.isFinite(city.longitude) ? city : null;
    } catch {
      return null;
    }
  }

  private saveCity(city: City) {
    try {
      localStorage.setItem(SAVED_CITY_KEY, JSON.stringify(city));
    } catch {}
  }
}
