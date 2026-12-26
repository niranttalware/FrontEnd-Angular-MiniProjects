import { Component, Input } from '@angular/core';
import { IconName } from '../../Services/weather.models';

// Decorative weather icon, the description is always shown as text next to it
@Component({
  selector: 'app-weather-icon',
  templateUrl: './weather-icon.component.html',
  styles: [':host { display: inline-block; width: 1em; height: 1em; line-height: 0; } svg { width: 100%; height: 100%; }']
})
export class WeatherIconComponent {
  @Input() name: IconName = 'cloud';

  get hasSmallSky() { return this.name === 'partly-day' || this.name === 'partly-night'; }
  get hasCloud() { return this.name !== 'sun' && this.name !== 'moon'; }
}
