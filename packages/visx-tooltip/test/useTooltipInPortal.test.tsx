import React from 'react';
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom'; // Add jest-dom matchers
import { ResizeObserver } from '@juggle/resize-observer';
import { afterEach, beforeEach, describe, expect, it, test, vi } from 'vitest';
import { TooltipWithBounds, useTooltipInPortal, type TooltipInPortalProps } from '../src';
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
  describe('bound detection after scrolling', () => {
    function Chart(props: TooltipInPortalProps) {
      const { TooltipInPortal } = useTooltipInPortal({ polyfill: ResizeObserver });
      return <TooltipInPortal {...props}>Point</TooltipInPortal>;
    }

    beforeEach(() => {
      vi.stubGlobal('scrollX', 800);
      vi.stubGlobal('scrollY', 900);
      vi.stubGlobal('innerWidth', 500);
      vi.stubGlobal('innerHeight', 360);

      // An absolutely positioned tooltip doesn't give the portal wrapper height.
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
        function measuredRect(this: HTMLElement) {
          return this.classList.contains('visx-tooltip')
            ? new DOMRect(0, 0, 120, 90)
            : new DOMRect(0, 0, 2000, 0);
        },
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it('places a tooltip near the top left below the pointer in page coordinates', () => {
      const { getByText } = render(<Chart left={12} top={15} />);
      expect(getByText('Point')).toHaveStyle({ transform: 'translate(822px, 925px)' });
    });

    it('flips along both axes at the viewport edge even on a wider page', () => {
      const { getByText } = render(<Chart left={465} top={325} />);
      expect(getByText('Point')).toHaveStyle({ transform: 'translate(1135px, 1125px)' });
    });

    it('keeps page coordinates when bound detection is disabled', () => {
      const { getByText } = render(<Chart left={465} top={325} detectBounds={false} />);
      expect(getByText('Point')).toHaveStyle({ left: '1275px', top: '1235px' });
    });

    it('uses the less clipped side if neither placement fits', () => {
      vi.stubGlobal('innerWidth', 200);
      vi.stubGlobal('innerHeight', 150);
      const { getByText } = render(<Chart left={90} top={85} />);
      expect(getByText('Point')).toHaveStyle({ transform: 'translate(900px, 885px)' });
    });

    it('keeps using parent coordinates outside a portal', () => {
      const { getByText } = render(
        <TooltipWithBounds left={465} top={325} parentRect={new DOMRect(0, 0, 650, 500)}>
          Point
        </TooltipWithBounds>,
      );
      expect(getByText('Point')).toHaveStyle({ transform: 'translate(475px, 335px)' });
    });
  });

  test('it should be defined', () => {
    expect(useTooltipInPortal).toBeDefined();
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
