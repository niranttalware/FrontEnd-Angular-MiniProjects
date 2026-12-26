export interface City {
  name: string;
  region: string;               // state and country, e.g. "Maharashtra, India"
  latitude: number;
  longitude: number;
}

export type IconName =
  | 'sun' | 'moon' | 'partly-day' | 'partly-night' | 'cloud' | 'fog' | 'rain' | 'snow' | 'thunder';

export interface Condition {
  description: string;
  icon: IconName;
}

export interface CurrentWeather {
  time: string;                 // local time of the city
  temperature: number;          // °C
  feelsLike: number;            // °C
  humidity: number;             // %
  wind: number;                 // km/h
  pressure: number;             // hPa
  condition: Condition;
  theme: 'clear' | 'cloudy' | 'rainy' | 'night';      // page background
}

export interface HourForecast {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  rainChance: number;           // %
  seaLevelPressure: number;
  groundLevelPressure: number;
  minTemperature: number;       // lowest and highest of that day
  maxTemperature: number;
  condition: Condition;
}

export interface DayForecast {
  date: string;
  min: number;
  max: number;
  rainChance: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  condition: Condition;
  hours: HourForecast[];
}

export interface WeatherData {
  city: City;
  current: CurrentWeather;
  days: DayForecast[];
  next24Hours: HourForecast[];
}

export interface CityTemperature {
  city: City;
  temperature?: number;         // missing until loaded
  condition?: Condition;
}
