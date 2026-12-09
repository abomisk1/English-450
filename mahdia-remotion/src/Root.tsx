import React from 'react';
import {Composition} from 'remotion';
import {Video, FPS, DURATION_SEC} from './Video';
import {Video102, FPS30, DURATION_102} from './Video102';

export const Root: React.FC = () => (
  <>
  <Composition
    id="Mahdia60"
    component={Video}
    durationInFrames={FPS * DURATION_SEC}
    fps={FPS}
    width={1080}
    height={1920}
  />
  <Composition id="Mahdia102" component={Video102} durationInFrames={FPS30 * DURATION_102} fps={FPS30} width={1080} height={1920} />
  </>
);
