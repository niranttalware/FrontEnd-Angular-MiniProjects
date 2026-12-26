import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MovieService } from './movie.service';

describe('MovieService', () => {
  let service: MovieService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    http = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('URL-encodes the search query', () => {
    service.searchMovies('Tom & Jerry/2').subscribe();
    const req = http.expectOne((r) => r.url.includes('media-imdb.com'));
    expect(req.request.url).toContain('tom%20%26%20jerry%2F2.json');
    req.flush({ d: [] });
  });

  it('maps results, drops non-title entries and shrinks posters', () => {
    let result: any[] = [];
    service.searchMovies('inception').subscribe((r) => (result = r));
    http.expectOne((r) => r.url.includes('media-imdb.com')).flush({
      d: [
        { id: 'tt1375666', l: 'Inception', qid: 'movie', y: 2010, s: 'Leonardo DiCaprio', i: { imageUrl: 'https://m.media-amazon.com/images/M/abc@._V1_.jpg' } },
        { id: 'nm0000138', l: 'Leonardo DiCaprio', qid: 'name' },
      ],
    });
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('Inception');
    expect(result[0].type).toBe('Movie');
    expect(result[0].poster).toContain('._V1_UX342_.jpg');
  });
});

describe('MovieService Wikipedia fallback', () => {
  it('falls back to Wikipedia when IMDb is unreachable', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(MovieService);
    const http = TestBed.inject(HttpTestingController);
    let result: any[] = [];
    service.searchMovies('avatar').subscribe((r) => (result = r));

    http.expectOne((r) => r.url.includes('media-imdb.com')).error(new ProgressEvent('error'));
    http.expectOne((r) => r.url.includes('wikipedia.org/w/api.php')).flush({
      query: {
        pages: [
          { pageid: 1, index: 1, title: 'Avatar (2009 film)', description: '2009 film by James Cameron' },
          { pageid: 2, index: 2, title: 'Avatar (franchise)', description: 'Disney media franchise' },
        ],
      },
    });
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('Avatar');
    expect(result[0].year).toBe(2009);
    expect(result[0].wikiKey).toBe('Avatar_(2009_film)');
  });
});
