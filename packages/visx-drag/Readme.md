# @visx/drag

<a title="@visx/drag npm downloads" href="https://www.npmjs.com/package/@visx/drag">
  <img src="https://img.shields.io/npm/dm/@visx/drag.svg?style=flat-square" />
</a>

`@visx/drag` provides `react` components and hooks for making items within an interface (or chart)
draggable.

When wiring pointer handlers with `useDrag` or the `Drag` render prop, pass `dragCancel` to
`onPointerCancel` alongside the start, move, and end handlers. Cancellation keeps the last drag
position, clears the active drag state, and invokes `onDragCancel` instead of `onDragEnd`.

## Installation

```
npm install --save @visx/drag
```
