export interface Group<T> {
  key: string;
  values: T[];
}

export function groupByArray<T>(
  xs: T[] | undefined,
  key: keyof T | string | number | ((key: T) => string)
): Group<T>[] {
  if (!xs) {
    return [];
  }

  return xs.reduce((rv, x) => {
    const v = key instanceof Function ? key(x) : x[key as string | number];
    const el = rv.find((r) => r && r.key === v);

    if (el) {
      el.values.push(x);
    } else {
      rv.push({ key: v, values: [x] });
    }

    return rv;
  }, []);
}
