import { Loadable } from './loading';

export interface ApiResult<T> extends Loadable<T> {
  pagination?: PaginationResult;
}

export interface PaginationResult {
  rows: string;
  totalRows: string;
  page: string;
  totalPages: string;
}
