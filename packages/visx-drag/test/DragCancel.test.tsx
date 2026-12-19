import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { Drag } from '../src';

describe('<Drag /> pointer cancellation', () => {
  test('leaves the last position and ends capture without reporting a completed drag', () => {
    const onDragEnd = vi.fn();
    const onDragCancel = vi.fn();
    const { container, getByTestId, queryByTestId } = render(
      <svg width={100} height={100}>
        <Drag
          width={100}
          height={100}
          resetOnStart
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
        >
          {({ dragStart, isDragging }) => (
            <g onPointerDown={dragStart} data-testid="draggable">
              {isDragging && <text data-testid="dragging">Dragging</text>}
            </g>
          )}
        </Drag>
      </svg>,
    );

    fireEvent.pointerDown(getByTestId('draggable'), { pointerId: 1, clientX: 10, clientY: 10 });
    const capture = container.querySelector('rect')!;
    fireEvent.pointerMove(capture, { pointerId: 1, clientX: 25, clientY: 20 });
    fireEvent.pointerCancel(capture, { pointerId: 2 });
    expect(getByTestId('dragging')).toBeTruthy();
    expect(onDragCancel).not.toHaveBeenCalled();

    fireEvent.pointerCancel(capture, { pointerId: 1 });
    expect(queryByTestId('dragging')).toBeNull();
    expect(container.querySelector('rect')).toBeNull();
    expect(onDragCancel).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ isDragging: false, dx: 15, dy: 10 }),
    );
    expect(onDragEnd).not.toHaveBeenCalled();

    fireEvent.pointerDown(getByTestId('draggable'), { pointerId: 3 });
    fireEvent.pointerUp(container.querySelector('rect')!, { pointerId: 3 });
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });
});
