import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import BaseBrush from '../src/BaseBrush';

describe('<BaseBrush /> pointer cancellation', () => {
  test.each(['.visx-brush-selection', '.visx-brush-handle-right', '.visx-brush-corner-topLeft'])(
    'releases the active selection or resize target %s',
    (selector) => {
      const onBrushEnd = vi.fn();
      const onChange = vi.fn();
      const { container } = render(
        <svg>
          <BaseBrush
            height={100}
            width={100}
            left={0}
            top={0}
            initialBrushPosition={{ start: { x: 20, y: 20 }, end: { x: 60, y: 60 } }}
            resizeTriggerAreas={['right', 'topLeft']}
            selectedBoxStyle={{}}
            onBrushEnd={onBrushEnd}
            onChange={onChange}
          />
        </svg>,
      );

      const target = container.querySelector(selector)!;
      fireEvent.pointerDown(target, { pointerId: 1, clientX: 30, clientY: 30 });
      fireEvent.pointerMove(target, { pointerId: 1, clientX: 40, clientY: 40 });
      fireEvent.pointerCancel(target, { pointerId: 1 });

      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ isBrushing: false, activeHandle: null }),
      );
      expect(onBrushEnd).not.toHaveBeenCalled();
      expect((target as SVGElement).style.pointerEvents).not.toBe('none');
    },
  );

  test.each([false, true])(
    'stops brushing and does not commit (window listeners: %s)',
    (useWindowMoveEvents) => {
      const onBrushEnd = vi.fn();
      const onChange = vi.fn();
      const { container } = render(
        <svg>
          <BaseBrush
            height={100}
            width={100}
            left={0}
            top={0}
            selectedBoxStyle={{}}
            useWindowMoveEvents={useWindowMoveEvents}
            onBrushEnd={onBrushEnd}
            onChange={onChange}
          />
        </svg>,
      );

      const overlay = container.querySelector('.visx-brush-overlay')!;
      fireEvent.pointerDown(overlay, { pointerId: 1, clientX: 10, clientY: 10 });
      expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ isBrushing: true }));

      fireEvent.pointerCancel(overlay, { pointerId: 1 });
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ isBrushing: false, brushingType: undefined, activeHandle: null }),
      );
      expect(onBrushEnd).not.toHaveBeenCalled();
    },
  );
});
