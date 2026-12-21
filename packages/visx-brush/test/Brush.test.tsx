import { scaleBand, scaleLinear } from '@visx/vendor/d3-scale';
import { Brush } from '../src';
import type { BaseBrushState } from '../src/BaseBrush';

function convert(brush: Brush, extent: BaseBrushState['extent']) {
  return brush.convertRangeToDomain({ extent, bounds: extent } as BaseBrushState);
}

describe('<Brush />', () => {
  test('it should be defined', () => {
    expect(Brush).toBeDefined();
  });

  describe('convertRangeToDomain()', () => {
    test('it should report pixel x0/x1 and xValues for band x scales', () => {
      const xScale = scaleBand<string>().domain(['a', 'b', 'c', 'd']).range([0, 100]);
      const yScale = scaleLinear().domain([0, 10]).range([100, 0]);
      const brush = new Brush({ xScale, yScale, width: 100, height: 100 });

      const result = convert(brush, { x0: 30, x1: 80, y0: 0, y1: 100 });

      expect(result.x0).toBe(30);
      expect(result.x1).toBe(80);
      expect(result.xValues).toEqual(['b', 'c', 'd']);
    });

    test('it should report pixel y0/y1 and yValues for band y scales', () => {
      const xScale = scaleLinear().domain([0, 10]).range([0, 100]);
      const yScale = scaleBand<string>().domain(['a', 'b']).range([0, 100]);
      const brush = new Brush({ xScale, yScale, width: 100, height: 100 });

      const result = convert(brush, { x0: 0, x1: 100, y0: 10, y1: 40 });

      expect(result.y0).toBe(10);
      expect(result.y1).toBe(40);
      expect(result.yValues).toEqual(['a']);
    });

    test('it should keep reporting domain values for linear scales', () => {
      const xScale = scaleLinear().domain([0, 100]).range([0, 100]);
      const yScale = scaleLinear().domain([0, 100]).range([100, 0]);
      const brush = new Brush({ xScale, yScale, width: 100, height: 100 });

      const result = convert(brush, { x0: 20, x1: 50, y0: 20, y1: 50 });

      expect(result.x0).toBe(18);
      expect(result.x1).toBe(52);
      expect(result.xValues).toBeUndefined();
    });
  });
});
