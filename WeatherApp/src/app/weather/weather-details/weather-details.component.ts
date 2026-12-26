import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { HourForecast } from '../../Services/weather.models';

@Component({
  selector: 'app-weather-details',
  templateUrl: './weather-details.component.html',
  styleUrl: './weather-details.component.css'
})
export class WeatherDetailsComponent {

  constructor(@Inject(MAT_DIALOG_DATA) public data: HourForecast) {}     //dependancy Injection
}
