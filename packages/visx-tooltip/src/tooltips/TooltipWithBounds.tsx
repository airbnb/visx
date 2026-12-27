import type { HTMLAttributes, Ref, CSSProperties } from 'react';
import type { WithBoundingRectsProps } from '@visx/bounds';
import { withBoundingRects } from '@visx/bounds';

import type { TooltipProps } from './Tooltip';
import Tooltip, { defaultStyles } from './Tooltip';
import { TooltipPositionProvider } from '../context/TooltipPositionContext';

export type TooltipWithBoundsProps = TooltipProps &
  HTMLAttributes<HTMLDivElement> &
  WithBoundingRectsProps & { nodeRef?: Ref<HTMLDivElement> };

// Prefer the positive direction when it fits. If neither side fits, use
// the one with more visible space.
function shouldFlipInViewport(anchor: number, offset: number, size: number, extent: number) {
  const after = extent - anchor - offset;
  const before = anchor - offset;
  return size > after && before > after;
}

function TooltipWithBounds({
  children,
  getRects,
  left: initialLeft = 0,
  offsetLeft = 10,
  offsetTop = 10,
  parentRect: parentBounds,
  rect: ownBounds,
  style = defaultStyles,
  top: initialTop = 0,
  unstyled = false,
  useViewportBounds = false,
  nodeRef,
  ...otherProps
}: TooltipWithBoundsProps & { useViewportBounds?: boolean }) {
  let transform: CSSProperties['transform'];
  let placeTooltipLeft = false;
  let placeTooltipUp = false;

  if (ownBounds && parentBounds) {
    let left = initialLeft;
    let top = initialTop;

    // Portal anchors are page coordinates. Only the collision checks need
    // viewport coordinates, even when the portal wrapper has a nonzero width.
    if (useViewportBounds) {
      placeTooltipLeft = shouldFlipInViewport(
        left - window.scrollX,
        offsetLeft,
        ownBounds.width,
        window.innerWidth,
      );
    } else if (parentBounds.width) {
      const rightPlacementClippedPx = left + offsetLeft + ownBounds.width - parentBounds.width;
      const leftPlacementClippedPx = ownBounds.width - left - offsetLeft;
      placeTooltipLeft =
        rightPlacementClippedPx > 0 && rightPlacementClippedPx > leftPlacementClippedPx;
    } else {
      const rightPlacementClippedPx = left + offsetLeft + ownBounds.width - window.innerWidth;
      const leftPlacementClippedPx = ownBounds.width - left - offsetLeft;
      placeTooltipLeft =
        rightPlacementClippedPx > 0 && rightPlacementClippedPx > leftPlacementClippedPx;
    }

    if (useViewportBounds) {
      placeTooltipUp = shouldFlipInViewport(
        top - window.scrollY,
        offsetTop,
        ownBounds.height,
        window.innerHeight,
      );
    } else if (parentBounds.height) {
      const bottomPlacementClippedPx = top + offsetTop + ownBounds.height - parentBounds.height;
      const topPlacementClippedPx = ownBounds.height - top - offsetTop;
      placeTooltipUp =
        bottomPlacementClippedPx > 0 && bottomPlacementClippedPx > topPlacementClippedPx;
    } else {
      placeTooltipUp = top + offsetTop + ownBounds.height > window.innerHeight;
    }

    left = placeTooltipLeft ? left - ownBounds.width - offsetLeft : left + offsetLeft;
    top = placeTooltipUp ? top - ownBounds.height - offsetTop : top + offsetTop;

    left = Math.round(left);
    top = Math.round(top);

    transform = `translate(${left}px, ${top}px)`;
  }

  return (
    <Tooltip
      ref={nodeRef}
      style={{
        left: 0,
        top: 0,
        transform,
        ...(!unstyled && style),
      }}
      {...otherProps}
    >
      <TooltipPositionProvider
        value={{ isFlippedVertically: !placeTooltipUp, isFlippedHorizontally: !placeTooltipLeft }}
      >
        {children}
      </TooltipPositionProvider>
    </Tooltip>
  );
}

export const TooltipWithViewportBounds = withBoundingRects((props: TooltipWithBoundsProps) => (
  <TooltipWithBounds {...props} useViewportBounds />
));

export default withBoundingRects<TooltipWithBoundsProps>(TooltipWithBounds);
