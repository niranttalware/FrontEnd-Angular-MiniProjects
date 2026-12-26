import { Component, OnInit } from '@angular/core';
import { WeatherService } from '../Services/weather.service';
import { WeatherDetailsComponent } from './weather-details/weather-details.component';
import { MatDialog } from '@angular/material/dialog';
import { DashboardComponent } from './dashboard/dashboard.component'; 


@Component({
  selector: 'app-dashboard',
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.css']
})
export class WeatherComponent implements OnInit {
  weatherData: any; // To store the weather data

  constructor(private weatherService: WeatherService, private dialog: MatDialog) {}

  ngOnInit(): void {
    // Fetch weather data when the component initializes
    this.weatherService.getWeatherData().subscribe(
      data => {
        this.weatherData = data || []; // Store the fetched data
      },
      error => {
        console.error('Error fetching weather data', error); // Log errors
      }
    );
  }

  openDialog(weather: any): void {            // Open dialog to show detailed weather information
    const dialogRef = this.dialog.open(WeatherDetailsComponent, {
      data: weather,            //passing the data
    });
  }

  getTemperatureInCelsius(tempK: number): number {
    return Math.round(tempK - 273.15); // Convert from Kelvin to Celsius
  }
  
}
