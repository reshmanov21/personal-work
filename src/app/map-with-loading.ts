import { OperatorFunction, Observable, iif, of, MonoTypeOperatorFunction } from 'rxjs';
import { switchMap, tap, filter, map } from 'rxjs/operators';
import { Loadable } from './models/loading';
import { PaginationResult, ApiResult } from './models/api-results';

export function loadingIfTap<T>(
  next: (value: T) => void,
  loading: () => void
): MonoTypeOperatorFunction<Loadable<any>> {
  return tap((value: Loadable<T>) => {
    if (value.warn || value.error) {
      return;
    }

    if (!value.loading) {
      next(value.data);
    } else {
      loading();
    }
  });
}

export function filterLoading<T>(): MonoTypeOperatorFunction<Loadable<T>> {
  return filter((value: Loadable<T>) => !value.loading);
}

export function ifLoadingTap<T>(next: () => void): MonoTypeOperatorFunction<Loadable<T>> {
  return tap((value: Loadable<T>) => {
    if (value.loading) {
      next();
    }
  });
}

export function pagniationTap<T>(
  next: (pagination: PaginationResult) => void
): MonoTypeOperatorFunction<Loadable<T>> {
  return tap((value: ApiResult<T>) => {
    if (!value.error && !value.warn && !value.loading && value.pagination) {
      next(value.pagination);
    }
  });
}

export function loadingTap<T>(next: (value: T) => void): MonoTypeOperatorFunction<Loadable<T>> {
  return tap((value: Loadable<T>) => {
    if (!value.error && !value.warn && !value.loading) {
      next(value.data);
    }
  });
}

export function loadingMap<T, R>(
  project: (value: T, index: number) => R
): OperatorFunction<Loadable<T>, Loadable<R>> {
  return map((value, i) => {
    if (!value.error && !value.warn && !value.loading) {
      return { loading: false, data: project(value.data, i) };
    }

    return (value as unknown) as Loadable<R>;
  });
}
