import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { POPULAR_CITIES, WeatherDataService } from './weather-data.service';
import { WeatherData } from './weather.models';

// API response for 2 days with an entry every 3 hours
export function forecastResponse() {
  const dates = ['2026-01-01', '2026-01-02'];
  const time = dates.flatMap(date => [0, 3, 6, 9, 12, 15, 18, 21].map(hour => `${date}T${String(hour).padStart(2, '0')}:00`));
  const all = (value: number) => time.map(() => value);
  return {
    current: {
      time: '2026-01-01T15:30', temperature_2m: 27.4, apparent_temperature: 29, relative_humidity_2m: 60,
      pressure_msl: 1012, wind_speed_10m: 11, weather_code: 61, is_day: 1,
    },
    hourly: {
      time, temperature_2m: time.map((_, i) => i), apparent_temperature: all(20), relative_humidity_2m: all(50),
      precipitation_probability: all(10), pressure_msl: all(1010), surface_pressure: all(1000),
      wind_speed_10m: all(5), weather_code: all(0), is_day: all(0),
    },
    daily: {
      time: dates, weather_code: [61, 0], temperature_2m_max: [30, 31], temperature_2m_min: [20, 21],
      precipitation_probability_max: [80, 0], uv_index_max: [6, 7],
      sunrise: dates.map(date => `${date}T07:00`), sunset: dates.map(date => `${date}T18:00`),
    },
  };
}

describe('WeatherDataService', () => {
  let service: WeatherDataService;
  let http: HttpTestingController;
  let data: WeatherData | null;

  const forecastRequest = (latitude: number) =>
    http.expectOne(request => request.url.includes('/forecast') && request.params.get('latitude') === String(latitude));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(WeatherDataService);
    http = TestBed.inject(HttpTestingController);
    service.weatherData$.subscribe(value => (data = value));
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should convert the forecast', () => {
    service.ShareWeatherData();
    forecastRequest(POPULAR_CITIES[0].latitude).flush(forecastResponse());

    expect(data?.city.name).toBe('Mumbai');
    expect(data?.current.condition).toEqual({ description: 'Rain', icon: 'rain' });
    expect(data?.current.theme).toBe('rainy');
    expect(data?.days.map(day => day.hours.length)).toEqual([8, 8]);
    expect(data?.days[1].hours[0].maxTemperature).toBe(31);
    expect(data?.next24Hours.length).toBe(8);
    expect(data?.next24Hours[0].time).toBe('2026-01-01T18:00');
  });

  it('should ignore the response of the previous city', () => {
    service.ShareWeatherData(POPULAR_CITIES[1]);
    const first = forecastRequest(POPULAR_CITIES[1].latitude);
    service.ShareWeatherData(POPULAR_CITIES[2]);

    expect(first.cancelled).toBeTrue();
    forecastRequest(POPULAR_CITIES[2].latitude).flush(forecastResponse());
    expect(data?.city.name).toBe('Bengaluru');
    expect(JSON.parse(localStorage.getItem('weather-city')!).name).toBe('Bengaluru');
  });

  it('should report an error', () => {
    let error: string | null = null;
    service.error$.subscribe(value => (error = value));
    service.ShareWeatherData();
    forecastRequest(POPULAR_CITIES[0].latitude).error(new ProgressEvent('error'));

    expect(error!).toContain('Mumbai');
  });

  it('should return no cities when nothing is found', () => {
    let cities: unknown;
    service.searchCities('zzzz').subscribe(value => (cities = value));
    http.expectOne(request => request.url.includes('/search')).flush({ generationtime_ms: 0.1 });

    expect(cities).toEqual([]);
  });
});
