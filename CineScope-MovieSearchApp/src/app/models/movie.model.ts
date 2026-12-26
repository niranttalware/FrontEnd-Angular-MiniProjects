export interface Movie {
  /** IMDb title id (e.g. "tt1375666") or "wiki-<pageid>" when the result came from the Wikipedia fallback */
  id: string;
  title: string;
  year: number | null;
  /** e.g. "2010" or "2008-2013" */
  yearLabel: string;
  poster: string | null;
  cast: string;
  /** "Movie", "TV Series", "TV Movie", ... */
  type: string;
  /** Wikipedia page key, set only for results from the Wikipedia fallback */
  wikiKey?: string;
  /** Short store description, set for titles from the iTunes chart (used if Wikipedia has no summary) */
  summary?: string;
}

export interface MovieDetails extends Movie {
  overview: string;
  wikiUrl: string | null;
}
