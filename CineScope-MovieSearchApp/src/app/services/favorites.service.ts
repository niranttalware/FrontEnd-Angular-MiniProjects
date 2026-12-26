import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Movie } from '../models/movie.model';

const STORAGE_KEY = 'movieSearchApp.favorites.v2';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _items = signal<Movie[]>(this.load());

  readonly items = this._items.asReadonly();

  isFavorite(id: string): boolean {
    return this._items().some((m) => m.id === id);
  }

  /** Adds the movie if missing, removes it otherwise. Returns true if it is now a favorite. */
  toggle(movie: Movie): boolean {
    const exists = this.isFavorite(movie.id);
    const next = exists
      ? this._items().filter((m) => m.id !== movie.id)
      : [this.slim(movie), ...this._items()];
    this._items.set(next);
    this.save(next);
    return !exists;
  }

  // Store only the card fields (not the Wikipedia overview) to keep storage small.
  private slim(m: Movie): Movie {
    return { id: m.id, title: m.title, year: m.year, yearLabel: m.yearLabel, poster: m.poster, cast: m.cast, type: m.type };
  }

  private load(): Movie[] {
    if (!this.isBrowser) return [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((m) => m && typeof m.id === 'string') : [];
    } catch {
      return [];
    }
  }

  private save(items: Movie[]): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full or unavailable – favorites just won't persist */
    }
  }
}
