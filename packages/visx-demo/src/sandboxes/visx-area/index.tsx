import React from 'react';
import { createRoot } from 'react-dom/client';
import { ParentSize } from '@visx/responsive';
import { appleStock } from '@visx/mock-data';

import Example from './Example';
import './sandbox-styles.css';

const root = createRoot(document.getElementById('root')!);

root.render(
  <ParentSize>
    {({ width, height }) => <Example width={width} height={height} data={appleStock} />}
  </ParentSize>,
);
