import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { RouterModule } from '@angular/router';

import { WeatherDetailsComponent } from './weather-details.component';
import { WeatherModule } from '../weather.module';
import { HourForecast } from '../../Services/weather.models';

describe('WeatherDetailsComponent', () => {
  let fixture: ComponentFixture<WeatherDetailsComponent>;

  const hour: HourForecast = {
    time: '2026-01-01T15:00', temperature: 27.4, feelsLike: 29, humidity: 60, wind: 11, rainChance: 80,
    seaLevelPressure: 1012, groundLevelPressure: 1001, minTemperature: 20, maxTemperature: 30,
    condition: { description: 'Rain', icon: 'rain' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherModule, RouterModule.forRoot([])],
      providers: [{ provide: MAT_DIALOG_DATA, useValue: hour }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WeatherDetailsComponent);
    fixture.detectChanges();
  });

  it('should show the details', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Thursday, 3:00 PM');
    expect(text).toContain('27°C');
    expect(text).toContain('1,001 hPa');
  });
});
