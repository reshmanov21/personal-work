// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { switchMap, map, startWith, tap } from 'rxjs/operators';
// import { Observable, combineLatest, of, ReplaySubject } from 'rxjs';
// import { ApiResult } from '../models/api-results';
// import { Loadable } from '../models/loading';
// import { KnownChartData } from '../models/interaction';

// export type ConfigItemNames =
//   | 'chart_name'
//   | 'chart_type'
//   | 'dimension_list'
//   | 'attribute_list'
//   | 'function_list'
//   | 'sort_order'
//   | 'clear_filter'
//   | 'substitute_filter'
//   | 'bookmark';

// export interface Overrides extends Partial<ChartConfig>, Partial<UserFilters> {}

// export interface ChartConfig {
//   chart_config: ConfigNameValue[];
// }

// export interface ConfigNameValue {
//   config_item: ConfigItemNames;
//   config_value: string[] | string | null;
// }

// interface ChartData<T> {
//   chartData: T[];
// }

// interface ChartPageData<T> extends ChartData<T> {
//   rows: string;
//   totalRows: string;
//   page: string;
//   totalPages: string;
// }

// interface ChartError {
//   Chart_Api_Error: string;
// }

// interface ChartWarning {
//   Chart_Api_Warning: string;
// }

// export interface PageNumbers {
//   page: number;
//   pageSize: number;
// }

// type FnGetChart<T> = ChartData<T> | ChartPageData<T> | ChartError | ChartWarning;

// export function isChartError(object: any): object is ChartError {
//   return 'Chart_Api_Error' in object;
// }

// export function isChartWarning(object: any): object is ChartWarning {
//   return 'Chart_Api_Warning' in object;
// }

// export function isChartPageData<T>(object: any): object is ChartPageData<T> {
//   return 'page' in object;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class ChartService {
//   private _savedCharts$ = new ReplaySubject<Loadable<string[]>>(1);

//   public readonly savedCharts$ = this._savedCharts$.asObservable();

//   constructor(private http: HttpClient, private filtersService: FiltersService) {
//     this.loadSavedCharts().subscribe();
//   }

//   public getChart<T = KnownChartData>(
//     chartId: string,
//     pageUpdates?: Observable<PageNumbers>,
//     configOverride?: Observable<Overrides>
//   ): Observable<ApiResult<T[]>> {
//     let page$: Observable<Loadable<PageNumbers>>;
//     let config$: Observable<Loadable<Overrides>>;

//     if (pageUpdates) {
//       page$ = new Observable((sub) => {
//         pageUpdates.subscribe(
//           (pages) => {
//             sub.next({ loading: true });
//             sub.next({ loading: false, data: pages });
//           },
//           (error) => sub.error(error),
//           () => sub.complete()
//         );
//       });
//     } else {
//       page$ = of({ loading: false, data: { page: 0, pageSize: 0 } });
//     }

//     if (configOverride) {
//       config$ = new Observable((sub) => {
//         configOverride.subscribe(
//           (conf) => {
//             sub.next({ loading: true });
//             sub.next({ loading: false, data: conf });
//           },
//           (error) => sub.error(error),
//           () => sub.complete()
//         );
//       });
//     } else {
//       config$ = of({ loading: false, data: {} });
//     }

//     return combineLatest([this.filtersService.filterChanges$, page$, config$]).pipe(
//       switchMap(([filterChanges, pageNumbers, override]) => {
//         if (filterChanges.loading || pageNumbers.loading || override.loading) {
//           return of({ loading: true });
//         }

//         return this.http
//           .post<FnGetChart<T>>('fn_get_chart2', override.data, {
//             params: {
//               chartId,
//               pageNumber: pageNumbers.data.page?.toString() || '0',
//               pageSize: pageNumbers.data.pageSize?.toString() || '0',
//             },
//           })
//           .pipe(
//             switchMap((x) => {
//               if (isChartError(x)) {
//                 return of({
//                   loading: false,
//                   error: x.Chart_Api_Error,
//                 });
//               }

//               if (isChartWarning(x)) {
//                 return of({
//                   loading: false,
//                   warn: x.Chart_Api_Warning,
//                 });
//               }

//               if (isChartPageData<T>(x)) {
//                 return of({
//                   loading: false,
//                   pagination: {
//                     rows: x.rows,
//                     totalRows: x.totalRows,
//                     page: x.page,
//                     totalPages: x.totalPages,
//                   },
//                   data: x.chartData,
//                 });
//               }

//               return of({
//                 loading: false,
//                 data: x.chartData,
//               });
//             })
//           );
//       })
//     );
//   }

//   public getChartBasic<T = KnownChartData>(
//     chartId: string,
//     pageNumbers?: PageNumbers,
//     configOverride?: Overrides
//   ): Observable<ApiResult<T[]>> {
//     return this.filtersService.filterChanges$.pipe(
//       switchMap((filterChanges) => {
//         if (filterChanges.loading) {
//           return of({ loading: true });
//         }

//         return this.http
//           .post<FnGetChart<T>>('fn_get_chart2', configOverride || {}, {
//             params: {
//               chartId,
//               pageNumber: pageNumbers?.page?.toString() || '0',
//               pageSize: pageNumbers?.pageSize?.toString() || '0',
//             },
//           })
//           .pipe(
//             switchMap((x) => {
//               if (isChartError(x)) {
//                 return of({
//                   loading: false,
//                   error: x.Chart_Api_Error,
//                 });
//               }

//               if (isChartWarning(x)) {
//                 return of({
//                   loading: false,
//                   warn: x.Chart_Api_Warning,
//                 });
//               }

//               if (isChartPageData<T>(x)) {
//                 return of({
//                   loading: false,
//                   pagination: {
//                     rows: x.rows,
//                     totalRows: x.totalRows,
//                     page: x.page,
//                     totalPages: x.totalPages,
//                   },
//                   data: x.chartData,
//                 });
//               }

//               return of({
//                 loading: false,
//                 data: x.chartData,
//               });
//             }),
//             startWith({ loading: true })
//           );
//       })
//     );
//   }

//   /**
//    * This should be called after user session is loaded otherwise bad things™.
//    */
//   public getChartWithNoUpdates<T = KnownChartData>(
//     chartId: string,
//     pageNumbers?: PageNumbers,
//     configOverride?: Overrides
//   ): Observable<ApiResult<T[]>> {
//     return this.http
//       .post<FnGetChart<T>>('fn_get_chart2', configOverride || {}, {
//         params: {
//           chartId,
//           pageNumber: pageNumbers?.page?.toString() || '0',
//           pageSize: pageNumbers?.pageSize?.toString() || '0',
//         },
//       })
//       .pipe(
//         switchMap((x) => {
//           if (isChartError(x)) {
//             return of({
//               loading: false,
//               error: x.Chart_Api_Error,
//             });
//           }

//           if (isChartWarning(x)) {
//             return of({
//               loading: false,
//               warn: x.Chart_Api_Warning,
//             });
//           }

//           if (isChartPageData<T>(x)) {
//             return of({
//               loading: false,
//               pagination: {
//                 rows: x.rows,
//                 totalRows: x.totalRows,
//                 page: x.page,
//                 totalPages: x.totalPages,
//               },
//               data: x.chartData,
//             });
//           }

//           return of({
//             loading: false,
//             data: x.chartData,
//           });
//         }),
//         startWith({ loading: true })
//       );
//   }

//   public getChartConfig(chartName: string): Observable<ChartConfig> {
//     return this.http.get<ChartConfig>('fn_get_chart_config', { params: { chartName } });
//   }

//   public saveChartConfig(chartName: string, config: ChartConfig): Observable<Loadable<string[]>> {
//     return this.http
//       .put<void>('fn_set_chart_config', config, { params: { chartName } })
//       .pipe(switchMap(() => this.loadSavedCharts()));
//   }

//   private loadSavedCharts(): Observable<Loadable<string[]>> {
//     return this.http.get<{ chart_name: string[] }>('fn_get_chart_list').pipe(
//       map((result) => ({ loading: false, data: result.chart_name || [] })),
//       startWith({ loading: true }),
//       tap((x) => this._savedCharts$.next(x))
//     );
//   }
// }
