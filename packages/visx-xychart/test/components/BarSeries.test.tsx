import { vi } from 'vitest';
import React, { useContext, useEffect } from 'react';
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { scaleLinear } from '@visx/scale';
import { DataContext, AnimatedBarSeries, BarSeries, useEventEmitter } from '../../src';
import getDataContext from '../mocks/getDataContext';
import setupTooltipTest from '../mocks/setupTooltipTest';
import { XYCHART_EVENT_SOURCE } from '../../src/constants';

const series = { data: [{}, {}], xAccessor: () => 0, yAccessor: () => 10 };
const seriesMissingData = {
  data: [{ x: 1 }, { x: 0, y: 3 }, { y: 2 }],
  xAccessor: (d: { x?: number }) => d.x,
  yAccessor: (d: { y?: number }) => d.y,
};

describe('<BarSeries />', () => {
  it('should be defined', () => {
    expect(BarSeries).toBeDefined();
  });

  it('should render rects', () => {
    const { container } = render(
      <DataContext.Provider value={getDataContext({ key: 'bar', ...series })}>
        <svg>
          <BarSeries dataKey={'bar'} {...series} />
        </svg>
      </DataContext.Provider>,
    );
    expect(container.querySelectorAll('rect')).toHaveLength(2);
  });

  it.each([false, true])('applies minLength from the baseline (horizontal: %s)', (horizontal) => {
    const values = {
      data: [0, 0.5, -0.5, 4].map((value) => ({ value })),
      xAccessor: (d: { value: number }) => d.value,
      yAccessor: (d: { value: number }) => d.value,
    };
    const context = {
      ...getDataContext({ key: 'bar', ...values }),
      horizontal,
      xScale: scaleLinear({ domain: [-5, 5], range: [0, 10] }),
      yScale: scaleLinear({ domain: [-5, 5], range: [10, 0] }),
    };
    const chart = (minLength?: number) => (
      <DataContext.Provider value={context}>
        <svg>
          <BarSeries dataKey="bar" {...values} minLength={minLength} />
        </svg>
      </DataContext.Provider>
    );
    const { container, rerender } = render(chart());
    const lengths = () =>
      Array.from(container.querySelectorAll('rect'), (rect) =>
        Number(rect.getAttribute(horizontal ? 'width' : 'height')),
      );
    expect(lengths()).toEqual([0, 0.5, 0.5, 4]);
    rerender(chart(2));
    expect(lengths()).toEqual([2, 2, 2, 4]);
    const positions = Array.from(container.querySelectorAll('rect'), (rect) =>
      Number(rect.getAttribute(horizontal ? 'x' : 'y')),
    );
    expect(positions).toEqual(horizontal ? [5, 5, 3, 5] : [3, 3, 5, 1]);
  });

  it('extends zero bars into the chart when the baseline is at the range end', () => {
    const values = { ...series, data: [{}], yAccessor: () => 0 };
    const context = {
      ...getDataContext({ key: 'bar', ...values }),
      yScale: scaleLinear({ domain: [-10, 0], range: [100, 0] }),
    };
    const { container } = render(
      <DataContext.Provider value={context}>
        <svg>
          <BarSeries dataKey="bar" {...values} minLength={2} />
        </svg>
      </DataContext.Provider>,
    );
    const rect = container.querySelector('rect');
    expect(rect).toHaveAttribute('y', '0');
    expect(rect).toHaveAttribute('height', '2');
  });

  it('should render rounded rects if radius is set', () => {
    const { container } = render(
      <DataContext.Provider value={getDataContext({ key: 'bar', ...series })}>
        <svg>
          <BarSeries dataKey={'bar'} radiusAll radius={4} {...series} />
        </svg>
      </DataContext.Provider>,
    );
    expect(container.querySelectorAll('path')).toHaveLength(2);
  });

  it('should use colorAccessor if passed', () => {
    const { container } = render(
      <DataContext.Provider value={getDataContext({ key: 'bar', ...series })}>
        <svg>
          <BarSeries
            dataKey={'bar'}
            {...series}
            colorAccessor={(_, i) => (i === 0 ? 'banana' : null)}
          />
        </svg>
      </DataContext.Provider>,
    );
    const rects = container.querySelectorAll('rect');
    expect(rects[0]).toHaveAttribute('fill', 'banana');
    expect(rects[1]).not.toHaveAttribute('fill', 'banana');
  });

  it('should not render rects if x or y is invalid', () => {
    const { container } = render(
      <DataContext.Provider value={getDataContext({ key: 'barMissingData', ...seriesMissingData })}>
        <svg>
          <BarSeries dataKey={'barMissingData'} {...seriesMissingData} />
        </svg>
      </DataContext.Provider>,
    );
    expect(container.querySelectorAll('rect')).toHaveLength(1);
  });

  it('should invoke showTooltip/hideTooltip on pointermove/pointerout', async () => {
    expect.assertions(2);

    const showTooltip = vi.fn();
    const hideTooltip = vi.fn();

    const EventEmitter = () => {
      const emit = useEventEmitter();

      useEffect(() => {
        if (emit) {
          // Get the SVG element to use as event target
          const svg = document.querySelector('svg');

          // Create PointerEvent with proper target
          const moveEvent = new PointerEvent('pointermove', {
            bubbles: true,
            clientX: 50,
            clientY: 50,
          });
          Object.defineProperty(moveEvent, 'target', {
            value: svg,
            enumerable: true,
          });

          const outEvent = new PointerEvent('pointerout', {
            bubbles: true,
          });
          Object.defineProperty(outEvent, 'target', {
            value: svg,
            enumerable: true,
          });

          emit(
            'pointermove',
            moveEvent as unknown as React.PointerEvent<Element>,
            XYCHART_EVENT_SOURCE,
          );
          emit(
            'pointerout',
            outEvent as unknown as React.PointerEvent<Element>,
            XYCHART_EVENT_SOURCE,
          );
        }
      });

      return null;
    };

    const ConditionalEventEmitter = () => {
      const { dataRegistry } = useContext(DataContext);
      // BarSeries won't render until its data is registered
      // wait for that to emit the events
      return dataRegistry?.get('bar') ? <EventEmitter /> : null;
    };

    setupTooltipTest(
      <>
        <BarSeries dataKey={'bar'} {...series} />
        <ConditionalEventEmitter />
      </>,
      { showTooltip, hideTooltip },
    );

    // Wait for async event handlers to be called
    await waitFor(() => {
      expect(showTooltip).toHaveBeenCalledTimes(1);
    });

    expect(hideTooltip).toHaveBeenCalledTimes(1);
  });
});

describe('<AnimatedBarSeries />', () => {
  it('should be defined', () => {
    expect(AnimatedBarSeries).toBeDefined();
  });
  it('should render an animated.rect', () => {
    const { container } = render(
      <DataContext.Provider value={getDataContext({ key: 'bar', ...series })}>
        <svg>
          <AnimatedBarSeries dataKey={'bar'} {...series} />
        </svg>
      </DataContext.Provider>,
    );
    expect(container.querySelectorAll('rect')).toHaveLength(series.data.length);
  });
});
