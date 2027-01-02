import { useContext, useMemo } from 'react';
import DataContext from '../context/DataContext';
import isValidNumber from '../typeguards/isValidNumber';
import getScaleBaseline from '../utils/getScaleBaseline';

export const DEFAULT_BAR_PADDING = 0.1;

/** Space between the closest bar centers on a continuous category scale. */
export default function useBarSpacing<Datum = unknown>(
  dataKeys: string | string[],
  getStackMeasure?: (datum: Datum, key: string) => unknown,
) {
  const { dataRegistry, horizontal, innerHeight, innerWidth, xScale, yScale } =
    useContext(DataContext);
  const size = horizontal ? innerHeight : innerWidth;

  return useMemo(() => {
    if (!dataRegistry || !xScale || !yScale) return undefined;
    const scale = horizontal ? yScale : xScale;
    if (!('invert' in scale)) return undefined;
    if (size === 0) return 0;

    // Collect only drawable positions, shared by every series in a group or stack.
    const positions = new Set<number>();
    const baseline = getStackMeasure ? undefined : getScaleBaseline(horizontal ? xScale : yScale);
    const keys = Array.isArray(dataKeys) ? dataKeys : [dataKeys];
    keys.forEach((key) => {
      const entry = dataRegistry.get(key);
      entry?.data.forEach((datum) => {
        const rawX = entry.xAccessor(datum);
        const rawY = entry.yAccessor(datum);
        const x = xScale(rawX);
        const y = yScale(rawY);
        if (!isValidNumber(x) || !isValidNumber(y)) return;

        // D3 can coerce missing measures to zero. Keep real zeros and any visible bars.
        const value = getStackMeasure ? getStackMeasure(datum, key) : horizontal ? rawX : rawY;
        const missing =
          value == null || value === false || (typeof value === 'string' && !value.trim());
        if (missing && (getStackMeasure || (horizontal ? x : y) === baseline)) return;
        positions.add(horizontal ? y : x);
      });
    });

    const range = scale.range();
    const start = Number(range[0]);
    const end = Number(range[range.length - 1]);
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    const sorted = Array.from(positions).sort((a, b) => a - b);
    let spacing = max - min;
    for (let i = 1; i < sorted.length; i += 1) {
      // Include neighbors at the edges, but ignore gaps entirely outside the chart.
      if (sorted[i] >= min && sorted[i - 1] <= max) {
        spacing = Math.min(spacing, sorted[i] - sorted[i - 1]);
      }
    }
    return spacing;
  }, [dataKeys, dataRegistry, horizontal, getStackMeasure, size, xScale, yScale]);
}
