import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { Movie, MovieDetails } from '../models/movie.model';

/** Shape of one entry returned by IMDb's public suggestion endpoint. */
interface ImdbSuggestion {
  id: string;
  l: string; // title
  qid?: string; // machine type, e.g. "movie", "tvSeries"
  s?: string; // top cast
  y?: number;
  yr?: string;
  i?: { imageUrl: string };
}
interface ImdbResponse {
  d?: ImdbSuggestion[];
}

interface WikiPage {
  pageid: number;
  title: string;
  index?: number;
  description?: string;
  thumbnail?: { source: string };
}
interface WikiQueryResponse {
  query?: { pages?: Record<string, WikiPage> };
}
interface WikiSearchResponse {
  pages?: { key: string; title: string; description?: string | null }[];
}
interface WikiSummary {
  extract?: string;
  content_urls?: { desktop?: { page?: string } };
  thumbnail?: { source: string };
}

/** One entry of Apple's public "Top Movies" RSS chart (updated daily). */
interface ItunesEntry {
  'im:name': { label: string };
  'im:image': { label: string }[];
  'im:releaseDate'?: { label: string };
  summary?: { label: string };
  category?: { attributes?: { label?: string } };
  id: { attributes: { 'im:id': string } };
}
interface ItunesFeed {
  feed?: { entry?: ItunesEntry[] };
}

const ALLOWED_TYPES: Record<string, string> = {
  movie: 'Movie',
  tvMovie: 'TV Movie',
  tvSeries: 'TV Series',
  tvMiniSeries: 'Mini-Series',
};

const SCREEN_DESCRIPTION = /film|television series|tv series|miniseries/i;
const NOT_A_TITLE = /character|adaptations|franchise|soundtrack|video game|film series|film festival|filmography/i;

/** Only used if the live chart can't be loaded. */
const FALLBACK_TITLES = [
  'Inception', 'The Dark Knight', 'Interstellar', 'Parasite', 'Avengers: Endgame',
  'The Shawshank Redemption', 'Oppenheimer', 'Spider-Man: Into the Spider-Verse', 'Dune',
  'Joker', 'Whiplash', 'The Godfather', 'Gladiator', 'La La Land', 'Mad Max: Fury Road',
  'Everything Everywhere All at Once',
];

/**
 * Key-free data sources:
 *  1. IMDb public suggestion endpoint -> search, posters, year, cast   (primary)
 *  2. Wikipedia                       -> search fallback, plus plot overviews
 *  3. Apple iTunes "Top Movies" chart -> the up-to-date home page feed
 * If IMDb is unreachable (blocked network, ad-blocker, outage) or finds nothing,
 * search automatically falls back to Wikipedia. No account or API key is needed.
 */
@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private readonly imdbUrl = 'https://v3.sg.media-imdb.com/suggestion/x';
  private readonly chartUrl = 'https://itunes.apple.com/us/rss/topmovies/limit=24/json';
  private readonly wikiApiUrl = 'https://en.wikipedia.org/w/api.php';
  private readonly wikiSearchUrl = 'https://en.wikipedia.org/w/rest.php/v1/search/page';
  private readonly wikiSummaryUrl = 'https://en.wikipedia.org/api/rest_v1/page/summary';

  constructor(private http: HttpClient) {}

  searchMovies(query: string): Observable<Movie[]> {
    const q = query.trim();
    return this.searchImdb(q).pipe(
      // IMDb blocked/down -> treat as "no results" and try Wikipedia.
      catchError(() => of<Movie[]>([])),
      switchMap((list) => (list.length ? of(list) : this.searchWikipedia(q))),
    );
  }

  /**
   * Home page feed: Apple's live "Top Movies" chart (new releases and what people are watching now).
   * Each title is matched to its IMDb entry for a better poster/cast; if no confident match is found
   * the chart's own artwork and description are used. Falls back to a fixed list if the chart is down.
   */
  getTrending(): Observable<Movie[]> {
    return this.http.get<ItunesFeed>(this.chartUrl).pipe(
      switchMap((res) => {
        const entries = res.feed?.entry ?? [];
        if (!entries.length) return this.getClassics();
        return forkJoin(entries.map((e) => this.resolveChartEntry(e)));
      }),
      catchError(() => this.getClassics()),
    );
  }

  private getClassics(): Observable<Movie[]> {
    return forkJoin(
      FALLBACK_TITLES.map((title) =>
        this.searchMovies(title).pipe(
          map((list) => list.find((m) => m.title.toLowerCase() === title.toLowerCase()) ?? list[0] ?? null),
          catchError(() => of(null)),
        ),
      ),
    ).pipe(map((list) => list.filter((m): m is Movie => !!m)));
  }

  private resolveChartEntry(e: ItunesEntry): Observable<Movie> {
    const title = e['im:name'].label.replace(/\s*\(\d{4}\)\s*$/, '').trim();
    const year = Number(/\b(19|20)\d{2}\b/.exec(e['im:releaseDate']?.label ?? '')?.[0]) || null;
    const art = e['im:image'].at(-1)?.label;
    const fallback: Movie = {
      id: `itunes-${e.id.attributes['im:id']}`,
      title,
      year,
      yearLabel: year ? String(year) : '—',
      poster: art ? art.replace(/\/\d+x\d+bb\.\w+$/, '/400x600bb.jpg') : null,
      cast: e.category?.attributes?.label ?? '',
      type: 'Movie',
      summary: e.summary?.label ?? '',
    };
    const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return this.searchImdb(title).pipe(
      map((list) => {
        const hit = list.find(
          (m) => m.type === 'Movie' && norm(m.title) === norm(title) && (!year || !m.year || Math.abs(m.year - year) <= 1),
        );
        return hit ? { ...hit, summary: fallback.summary, poster: hit.poster ?? fallback.poster } : fallback;
      }),
      catchError(() => of(fallback)),
    );
  }

  /** Looks up a plot overview on Wikipedia. Best effort: returns an empty overview on failure. */
  getDetails(movie: Movie): Observable<MovieDetails> {
    const empty: MovieDetails = { ...movie, overview: movie.summary ?? '', wikiUrl: null };
    const summary = (key: string) =>
      this.http.get<WikiSummary>(`${this.wikiSummaryUrl}/${encodeURIComponent(key)}`).pipe(
        map((s) => ({
          ...movie,
          poster: movie.poster ?? s.thumbnail?.source ?? null,
          overview: s.extract || movie.summary || '',
          wikiUrl: s.content_urls?.desktop?.page ?? null,
        })),
      );

    if (movie.wikiKey) return summary(movie.wikiKey).pipe(catchError(() => of(empty)));

    const kind = movie.type === 'Movie' || movie.type === 'TV Movie' ? 'film' : 'TV series';
    const q = `${movie.title} ${movie.year ?? ''} ${kind}`.replace(/\s+/g, ' ').trim();
    return this.http
      .get<WikiSearchResponse>(this.wikiSearchUrl, { params: { q, limit: 3 } })
      .pipe(
        switchMap((res) => {
          const hit = res.pages?.find((p) => SCREEN_DESCRIPTION.test(p.description ?? ''));
          return hit ? summary(hit.key) : of(empty);
        }),
        catchError(() => of(empty)),
      );
  }

  /** Link to the title on IMDb (or an IMDb search for Wikipedia-sourced results). */
  imdbLinkFor(movie: Movie): string {
    return movie.id.startsWith('tt')
      ? `https://www.imdb.com/title/${movie.id}/`
      : `https://www.imdb.com/find/?q=${encodeURIComponent(movie.title)}&s=tt`;
  }

  /** Sharper version of a grid poster for the details view (non-IMDb images are returned unchanged). */
  largePoster(url: string): string {
    return url.replace('._V1_UX342_.', '._V1_UX680_.');
  }

  private searchImdb(query: string): Observable<Movie[]> {
    // encodeURIComponent keeps characters like "&", "/" and "?" from breaking the URL.
    const url = `${this.imdbUrl}/${encodeURIComponent(query.toLowerCase())}.json`;
    return this.http.get<ImdbResponse>(url).pipe(
      map((res) =>
        (res.d ?? [])
          .filter((r) => r.id?.startsWith('tt') && r.qid && ALLOWED_TYPES[r.qid])
          .map((r) => ({
            id: r.id,
            title: r.l,
            year: r.y ?? null,
            yearLabel: r.yr ?? (r.y ? String(r.y) : '—'),
            poster: this.resizePoster(r.i?.imageUrl),
            cast: r.s ?? '',
            type: ALLOWED_TYPES[r.qid as string],
          })),
      ),
    );
  }

  private searchWikipedia(query: string): Observable<Movie[]> {
    const params = {
      action: 'query',
      generator: 'search',
      gsrsearch: `${query} film`,
      gsrlimit: 20,
      prop: 'pageimages|description',
      piprop: 'thumbnail',
      pithumbsize: 342,
      format: 'json',
      formatversion: 2,
      origin: '*',
    };
    return this.http.get<WikiQueryResponse | { query?: { pages?: WikiPage[] } }>(this.wikiApiUrl, { params }).pipe(
      map((res) => {
        const raw = res.query?.pages ?? [];
        const pages: WikiPage[] = Array.isArray(raw) ? raw : Object.values(raw);
        return pages
          .filter((p) => SCREEN_DESCRIPTION.test(p.description ?? '') && !NOT_A_TITLE.test(p.description ?? ''))
          .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
          .map((p) => this.wikiPageToMovie(p));
      }),
    );
  }

  private wikiPageToMovie(p: WikiPage): Movie {
    const desc = p.description ?? '';
    const year = Number(/\b(18|19|20)\d{2}\b/.exec(desc)?.[0] ?? /\((\d{4}) /.exec(p.title)?.[1]) || null;
    const isSeries = /television series|tv series|miniseries/i.test(desc);
    return {
      id: `wiki-${p.pageid}`,
      title: p.title.replace(/\s*\([^)]*(film|series)[^)]*\)\s*$/i, ''),
      year,
      yearLabel: year ? String(year) : '—',
      poster: p.thumbnail?.source ?? null,
      cast: desc, // e.g. "2009 film by James Cameron" – shown on hover
      type: isSeries ? 'TV Series' : 'Movie',
      wikiKey: p.title.replace(/ /g, '_'),
    };
  }

  /** IMDb posters can be 3000px wide; ask Amazon's CDN for a ~342px version (about 10x smaller). */
  private resizePoster(url?: string): string | null {
    if (!url) return null;
    return url.replace(/\._V1_.*\.(jpg|png)$/i, '._V1_UX342_.$1');
  }
}
