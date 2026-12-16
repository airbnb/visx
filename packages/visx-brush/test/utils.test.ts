import { createScale } from '@visx/scale';
import { getDomainFromExtent, scaleInvert } from '../src/utils';

describe('getDomainFromExtent()', () => {
  test('it should return { start, end } if scale.invert', () => {
    const scale = createScale({ domain: [0, 10], range: [2, 4] });
    const start = 0;
    const end = 1;
    const tolerentDelta = 0.5;
    const result = getDomainFromExtent(scale, start, end, tolerentDelta);
    expect(result.start).toBeDefined();
    expect(result.end).toBeDefined();
    expect(result.start).toEqual(scale.invert(start - tolerentDelta));
    expect(result.end).toEqual(scale.invert(end + tolerentDelta));
  });

  test('it should handle start > end', () => {
    const scale = createScale({ domain: [0, 10], range: [2, 4] });
    const start = 1;
    const end = 0;
    const tolerentDelta = 0.5;
    const result = getDomainFromExtent(scale, start, end, tolerentDelta);
    expect(result.start).toEqual(scale.invert(end - tolerentDelta));
    expect(result.end).toEqual(scale.invert(start + tolerentDelta));
  });

  test.each([
    [0, 30],
    [30, 0],
  ])('does not include values past the last band for range [%i, %i]', (start, end) => {
    const domain = ['a', 'b', 'c'];
    const scale = createScale({ type: 'band', domain, range: [start, end] });

    // Brush expands the selection by two pixels at each end.
    expect(getDomainFromExtent(scale, start, end, 2).values).toStrictEqual(domain);
  });

  test('returns no values for an empty band domain', () => {
    const domain: string[] = [];
    const scale = createScale({ type: 'band', domain, range: [0, 30] });
    expect(getDomainFromExtent(scale, 0, 30, 2).values).toStrictEqual([]);
  });

  test('it should return { values } for band scales', () => {
    const scale = createScale({
      type: 'band',
      domain: ['a', 'b', 'c'],
      range: [1.1, 3.5],
      round: false,
    });
    const domain = scale.domain();
    const start = 0;
    const end = 1;
    const tolerentDelta = 0.5;
    const result = getDomainFromExtent(scale, start, end, tolerentDelta);
    expect(result.values).toBeDefined();
    expect(result.values).toEqual([domain[0]]);
  });
});

describe('scaleInvert()', () => {
  test('it should return scale.invert(value) if scale.invert', () => {
    const scale = createScale({ domain: [0, 10], range: [2, 4] });
    const value = 3;
    const result = scaleInvert(scale, value);
    expect(result).toEqual(scale.invert(value));
  });

  test('it should return the index of domain item for scales without invert (like band)', () => {
    const scale = createScale({
      type: 'band',
      domain: ['a', 'b', 'c'],
      range: [1.1, 3.5],
      round: false,
    });
    const value = 3;
    const result = scaleInvert(scale, value);
    expect(result).toBe(2);
  });

  test('it should handle band scales where end < start', () => {
    const scale = createScale({
      type: 'band',
      domain: ['a', 'b', 'c'],
      range: [20, 1],
      round: false,
    });
    const value = 3;
    const result = scaleInvert(scale, value);
    expect(result).toBe(2);
  });
});
