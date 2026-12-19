import React from 'react';
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom'; // Add jest-dom matchers
import { ResizeObserver } from '@juggle/resize-observer';
import { useTooltipInPortal } from '../src';
import type { UseTooltipPortalOptions } from '../src/hooks/useTooltipInPortal';

interface TooltipWithZIndexProps {
  zIndexOption?: UseTooltipPortalOptions['zIndex'];
  zIndexProp?: UseTooltipPortalOptions['zIndex'];
}

const TooltipWithZIndex = ({ zIndexOption, zIndexProp }: TooltipWithZIndexProps) => {
  const { TooltipInPortal } = useTooltipInPortal({
    polyfill: ResizeObserver,
    zIndex: zIndexOption,
  });
  return (
    <TooltipInPortal zIndex={zIndexProp} data-testid="tooltip-portal">
      Hello
    </TooltipInPortal>
  );
};

describe('useTooltipInPortal()', () => {
  test('it should be defined', () => {
    expect(useTooltipInPortal).toBeDefined();
  });

  it.each([true, false])('forwards the tooltip div ref with detectBounds=%s', (detectBounds) => {
    const ref = React.createRef<HTMLDivElement>();
    function Example() {
      const { TooltipInPortal } = useTooltipInPortal({ polyfill: ResizeObserver, detectBounds });
      return <TooltipInPortal ref={ref}>Hello</TooltipInPortal>;
    }

    const { getByText, unmount } = render(<Example />);
    expect(ref.current).toBe(getByText('Hello'));
    if (detectBounds) expect(ref.current?.style.transform).toBe('translate(10px, 10px)');

    unmount();
    expect(ref.current).toBeNull();
  });

  it('should pass zIndex prop from options to Portal', async () => {
    const { baseElement } = render(<TooltipWithZIndex zIndexOption={1} />);

    await waitFor(
      () => {
        const portalDiv = baseElement.querySelector('[style*="z-index: 1"]');
        expect(portalDiv).toBeInTheDocument();
      },
      {
        timeout: 1000,
        interval: 100,
      },
    );
  });

  it('should pass zIndex prop from component to Portal', async () => {
    const { baseElement } = render(
      <TooltipWithZIndex zIndexOption={1} zIndexProp="var(--tooltip-zindex)" />,
    );

    await waitFor(
      () => {
        const portalDiv = baseElement.querySelector('[data-testid="tooltip-portal"]');
        expect(portalDiv).toBeInTheDocument();
      },
      {
        timeout: 1000,
        interval: 100,
      },
    );
  });
});
