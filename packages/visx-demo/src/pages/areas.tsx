import React from 'react';
import { appleStock } from '@visx/mock-data';
import Area from '../sandboxes/visx-area/Example';
import packageJson from '../sandboxes/visx-area/package.json';
import Show from '../components/Show';
import AreaSource from '!!raw-loader!../sandboxes/visx-area/Example';
import type { ShowProvidedProps } from '../types';

function AreaWithData({ width, height, margin }: ShowProvidedProps) {
  return <Area width={width} height={height} margin={margin} data={appleStock} />;
}

function AreasPage() {
  return (
    <Show
      component={AreaWithData}
      title="Areas"
      codeSandboxDirectoryName="visx-area"
      packageJson={packageJson}
    >
      {AreaSource}
    </Show>
  );
}
export default AreasPage;
