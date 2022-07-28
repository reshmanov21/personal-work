export interface Loading {
  loading: boolean;
  error?: string | unknown;
  warn?: string | unknown;
}

export interface Loadable<T> extends Loading {
  data?: T;
}
