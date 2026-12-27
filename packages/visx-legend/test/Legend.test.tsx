import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { scaleLinear } from '@visx/scale';

import { Legend } from '../src';
import { addMock, removeMock } from './svgMock';

const defaultProps = {
  scale: scaleLinear<number>({
    range: [10, 0],
    round: true,
    domain: [0, 10],
  }),
};

describe('<Legend />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    addMock();
  });
  afterEach(removeMock);

  test('it should be defined', () => {
    expect(Legend).toBeDefined();
  });

  test('the rectangle fills the requested legend shape size', () => {
    const { container } = render(
      <Legend {...defaultProps} shape="rect" shapeWidth="50%" shapeHeight="1.5em" />,
    );
    const svg = container.querySelector('.visx-legend-shape svg');
    expect(svg).toHaveAttribute('width', '50%');
    expect(svg).toHaveAttribute('height', '1.5em');
    expect(svg?.querySelector('rect')).toHaveAttribute('width', '100%');
    expect(svg?.querySelector('rect')).toHaveAttribute('height', '100%');
  });

  test('it should default style to display: flex, flex-direction: column', () => {
    const { container } = render(<Legend {...defaultProps} />);
    const legend = container.firstChild as HTMLElement;
    expect(legend.style.display).toBe('flex');
    expect(legend.style.flexDirection).toBe('column');
  });

  test('it should extend style prop', () => {
    const { container } = render(<Legend {...defaultProps} style={{ display: 'block' }} />);
    const legend = container.firstChild as HTMLElement;
    expect(legend.style.display).toBe('block');
    expect(legend.style.flexDirection).toBe('column');
  });

  test('it should pass through direction prop to style prop', () => {
    const { container } = render(<Legend {...defaultProps} direction="row" />);
    const legend = container.firstChild as HTMLElement;
    expect(legend.style.display).toBe('flex');
    expect(legend.style.flexDirection).toBe('row');
  });

  test('it should pass through legendLabelProps to legend labels', () => {
    const style = { fontFamily: 'Comic Sans MS' };
    const { container } = render(
      <Legend {...defaultProps} legendLabelProps={{ id: 'test-legend-label', style }} />,
    );

    const labelElement = container.querySelector('#test-legend-label');
    expect(labelElement).not.toBeNull();
    expect(labelElement).toHaveStyle('font-family: "Comic Sans MS"');
  });
});
