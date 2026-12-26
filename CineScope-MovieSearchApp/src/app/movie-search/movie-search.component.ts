import { Component, DestroyRef, ElementRef, HostListener, OnInit, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';

import { Movie, MovieDetails } from '../models/movie.model';
import { MovieService } from '../services/movie.service';
import { FavoritesService } from '../services/favorites.service';

type View = 'browse' | 'favorites';

/** Overviews longer than this are shortened behind a "Read more" button. */
const OVERVIEW_PREVIEW_LENGTH = 340;

@Component({
  selector: 'app-movie-search',
  standalone: false,
  templateUrl: './movie-search.component.html',
  styleUrl: './movie-search.component.css',
})
export class MovieSearchComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly skeletons = Array.from({ length: 10 });

  query = '';
  activeQuery = ''; // the term the current results belong to ('' = trending chart)
  movies: Movie[] = [];
  view: View = 'browse';

  isLoading = false;
  errorMessage = '';

  selected: MovieDetails | null = null;
  isDetailsLoading = false;
  overviewExpanded = false;
  private opener: HTMLElement | null = null; // gets keyboard focus back when the modal closes

  @ViewChild('modal') private modal?: ElementRef<HTMLElement>;

  toast = '';
  private toastTimer?: ReturnType<typeof setTimeout>;

  private readonly typed$ = new Subject<string>();
  private readonly request$ = new Subject<string>();

  constructor(
    public movieService: MovieService,
    public favorites: FavoritesService,
  ) {}

  get sectionTitle(): string {
    if (this.view === 'favorites') return 'My Favorites';
    return this.activeQuery ? `Results for “${this.activeQuery}”` : 'Trending now';
  }

  get visibleMovies(): Movie[] {
    return this.view === 'favorites' ? this.favorites.items() : this.movies;
  }

  get isOverviewLong(): boolean {
    // The margin avoids hiding just a few words behind "Read more".
    return (this.selected?.overview.length ?? 0) > OVERVIEW_PREVIEW_LENGTH + 80;
  }

  get overviewText(): string {
    const text = this.selected?.overview || 'No summary available. Open the IMDb page for the full details.';
    if (!this.isOverviewLong || this.overviewExpanded) return text;
    return text.slice(0, text.lastIndexOf(' ', OVERVIEW_PREVIEW_LENGTH)).replace(/[\s.,;:]+$/, '') + '…';
  }

  /** The "cast" field holds different things depending on where the title came from. */
  get castLabel(): string {
    const id = this.selected?.id ?? '';
    if (id.startsWith('tt')) return 'Starring';
    return id.startsWith('itunes-') ? 'Genre' : 'About';
  }

  ngOnInit(): void {
    // Search as you type (debounced). Enter / button press bypasses the debounce.
    this.typed$
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => this.request$.next(term));

    // switchMap cancels any in-flight request when a newer search starts.
    this.request$
      .pipe(
        tap((term) => {
          this.activeQuery = term;
          this.movies = [];
          this.errorMessage = '';
          this.isLoading = true;
        }),
        switchMap((term) =>
          (term ? this.movieService.searchMovies(term) : this.movieService.getTrending()).pipe(
            catchError(() => {
              this.errorMessage = 'Could not reach IMDb or Wikipedia. Check your internet connection, and turn off any VPN, proxy or ad-blocker that may be blocking them, then try again.';
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((list) => {
        this.isLoading = false;
        if (!list) return;
        this.movies = list;
        if (list.length === 0) {
          this.errorMessage = this.activeQuery
            ? `No movies found for “${this.activeQuery}”. Try a different title or check the spelling.`
            : 'Could not load movies right now. Please try again.';
        }
      });

    // Only hit the network in the browser (not during server-side rendering).
    if (this.isBrowser) this.request$.next('');
  }

  onQueryChange(): void {
    this.errorMessage = '';
    this.typed$.next(this.query.trim());
  }

  searchNow(): void {
    this.view = 'browse';
    this.request$.next(this.query.trim());
  }

  clearSearch(): void {
    this.query = '';
    this.view = 'browse';
    this.request$.next('');
  }

  setView(view: View): void {
    this.view = view;
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  toggleFavorite(movie: Movie, event?: Event): void {
    event?.stopPropagation();
    const added = this.favorites.toggle(movie);
    this.showToast(added ? `Added “${movie.title}” to favorites` : `Removed “${movie.title}” from favorites`);
  }

  openDetails(movie: Movie): void {
    this.selected = { ...movie, overview: '', wikiUrl: null };
    this.isDetailsLoading = true;
    this.overviewExpanded = false;
    this.opener = document.activeElement as HTMLElement | null;
    this.lockPageScroll(true);
    setTimeout(() => this.modal?.nativeElement.focus());
    this.movieService
      .getDetails(movie)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((details) => {
        // Ignore a late answer for a title that is no longer open.
        if (this.selected?.id !== details.id) return;
        this.selected = details;
        this.isDetailsLoading = false;
      });
  }

  @HostListener('document:keydown.escape')
  closeDetails(): void {
    if (!this.selected) return;
    this.selected = null;
    this.lockPageScroll(false);
    this.opener?.focus({ preventScroll: true });
  }

  /** Keeps Tab / Shift+Tab inside the open modal. */
  trapFocus(event: Event): void {
    const modal = this.modal?.nativeElement;
    const items = modal?.querySelectorAll<HTMLElement>('button, a[href]');
    if (!modal || !items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if ((event as KeyboardEvent).shiftKey) {
      if (active !== first && active !== modal) return;
      last.focus();
    } else {
      if (active !== last) return;
      first.focus();
    }
    event.preventDefault();
  }

  private lockPageScroll(lock: boolean): void {
    // Padding replaces the hidden scrollbar so the page behind doesn't jump sideways.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = lock && scrollbar ? `${scrollbar}px` : '';
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  private showToast(message: string): void {
    this.toast = message;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toast = ''), 2400);
  }
}
