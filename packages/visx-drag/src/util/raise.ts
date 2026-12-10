/**
 * Returns a new array with the item at the given zero-based index moved to the end.
 * The original array is unchanged, and the other items keep their relative order.
 *
 * SVG follows the painter's model: later sibling elements are painted on top of earlier ones.
 * When rendering items from an array in order, use `raise` to bring a dragged item to the front.
 *
 * ```ts
 * import { raise } from '@visx/drag';
 *
 * const items = ['a', 'b', 'c'];
 * raise(items, 1); // ['a', 'c', 'b']
 * ```
 */
export default function raise<T>(
  /** The array of items in rendering order. */
  items: T[],
  /** The zero-based index of an existing item to move to the end. */
  raiseIndex: number,
): T[] {
  const array = [...items];
  const lastIndex = array.length - 1;
  const [raiseItem] = array.splice(raiseIndex, 1);
  array.splice(lastIndex, 0, raiseItem);
  return array;
}
