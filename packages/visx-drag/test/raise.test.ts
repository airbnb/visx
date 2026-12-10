import { raise } from '../src';

describe('raise', () => {
  test('it should be defined', () => {
    expect(raise).toBeDefined();
  });

  test('moves the selected item to the end without changing the original array', () => {
    const items = ['a', 'b', 'c'];
    expect(raise(items, 0)).toEqual(['b', 'c', 'a']);
    expect(raise(items, 1)).toEqual(['a', 'c', 'b']);
    expect(raise(items, 2)).toEqual(['a', 'b', 'c']);
    expect(items).toEqual(['a', 'b', 'c']);
    expect(raise(items, 2)).not.toBe(items);
  });
});
