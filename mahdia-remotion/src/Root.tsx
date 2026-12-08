import React from 'react';
import {Composition} from 'remotion';
import {Video, FPS, DURATION_SEC} from './Video';

export const Root: React.FC = () => (
  <Composition
    id="Mahdia60"
    component={Video}
    durationInFrames={FPS * DURATION_SEC}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
