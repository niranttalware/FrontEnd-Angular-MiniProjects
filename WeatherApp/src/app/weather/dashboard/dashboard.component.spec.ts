import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { DashboardComponent } from './dashboard.component';
import { WeatherModule } from '../weather.module';
import { RouterModule } from '@angular/router';
import { forecastResponse } from '../../Services/weather-data.service.spec';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [WeatherModule, RouterModule.forRoot([]), NoopAnimationsModule],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(request => request.params.has('daily')).flush(forecastResponse());
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  it('should show the current weather', () => {
    expect(page.querySelector('.now')?.textContent).toContain('Mumbai');
    expect(page.querySelector('.temperature')?.textContent).toBe('27°');
  });

  it('should show the hours of the selected day', () => {
    expect(page.querySelector('#hours-title')?.textContent).toBe('Next 24 hours');
    page.querySelectorAll<HTMLElement>('.days button')[1].click();
    fixture.detectChanges();
    expect(page.querySelector('#hours-title')?.textContent).toBe('Friday, 2 January');
    expect(page.querySelectorAll('.hours button').length).toBe(8);
  });
});
