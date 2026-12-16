import React from 'react';
import { appleStock } from '@visx/mock-data';
import type { AreaProps } from '../../sandboxes/visx-area/Example';
import Area, { accentColor, background } from '../../sandboxes/visx-area/Example';
import GalleryTile from '../GalleryTile';

export { default as packageJson } from '../../sandboxes/visx-area/package.json';

const tileStyles = { background };
const detailsStyles = { color: accentColor };
const exampleProps = { data: appleStock };

export default function AreaTile() {
  return (
    <GalleryTile<AreaProps>
      title="AreaClosed"
      description="<Shape.AreaClosed />"
      exampleProps={exampleProps}
      exampleRenderer={Area}
      exampleUrl="/areas"
      detailsStyles={detailsStyles}
      tileStyles={tileStyles}
    />
  );
}
