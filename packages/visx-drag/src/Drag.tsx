/* eslint-disable react/jsx-handler-names */
import type { ReactNode } from 'react';
import type { UseDrag, UseDragOptions, HandlerArgs as HandlerArgsType } from './useDrag';
import useDrag from './useDrag';

export type HandlerArgs = HandlerArgsType;

export type DragProps = UseDragOptions & {
  /** Children render function which is passed the drag state and event callbacks. */
  children: (args: UseDrag) => ReactNode;
  /** Width of the drag container. */
  width: number;
  /** Height of the drag container. */
  height: number;
  /** Whether to render an invisible rect below children to capture the drag area as defined by width and height. */
  captureDragArea?: boolean;
  /** If defined, parent controls dragging state. */
  isDragging?: boolean;
};

export default function Drag({
  captureDragArea = true,
  snapToPointer = true,
  children,
  dx,
  dy,
  height,
  onDragCancel,
  onDragEnd,
  onDragMove,
  onDragStart,
  resetOnStart,
  width,
  x,
  y,
  isDragging,
  restrict,
  restrictToPath,
}: DragProps) {
  const drag = useDrag({
    resetOnStart,
    snapToPointer,
    onDragCancel,
    onDragEnd,
    onDragMove,
    onDragStart,
    x,
    y,
    dx,
    dy,
    isDragging,
    restrict,
    restrictToPath,
  });

  return (
    <>
      {drag.isDragging && captureDragArea && (
        <rect
          width={width}
          height={height}
          onPointerDown={drag.dragStart}
          onPointerMove={drag.dragMove}
          onPointerUp={drag.dragEnd}
          onPointerCancel={drag.dragCancel}
          fill="transparent"
        />
      )}
      {children(drag)}
    </>
  );
}
