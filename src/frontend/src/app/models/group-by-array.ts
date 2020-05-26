export function groupByArray<T>(
  xs: T[] | undefined,
  key: string | number | ((key: T) => string)
): { key: string; values: T[] }[] {
  if (!xs) {
    return [];
  }

  return xs.reduce((rv, x) => {
    const v = key instanceof Function ? key(x) : x[key];
    const el = rv.find(r => r && r.key === v);

    if (el) {
      el.values.push(x);
    } else {
      rv.push({ key: v, values: [x] });
    }

    return rv;
  }, []);
}
