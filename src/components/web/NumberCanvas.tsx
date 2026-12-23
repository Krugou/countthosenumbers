import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Vector3 } from 'three';
import { Number3D } from '../Number3D';

const ORIGIN = new Vector3(0, 0, 0);

interface NumberCanvasProps {
  /** Undefined while waiting for the first number, so WebGL is already warm. */
  number?: number;
  /** Position in the sequence; changes even when the same number repeats. */
  index: number;
}

const NumberCanvas: React.FC<NumberCanvasProps> = ({ number, index }) => (
  <Canvas camera={{ position: [2, 1, 9], fov: 50 }}>
    <ambientLight intensity={1} />
    <pointLight position={[10, 10, 10]} intensity={0.5} />
    <Suspense fallback={null}>
      {/* Rendering a blank label up front loads the font before it is needed */}
      <Number3D
        key={index}
        number={number}
        position={ORIGIN}
        isVisible={number !== undefined}
        isActive
        fontSize={4}
      />
    </Suspense>
  </Canvas>
);

export default NumberCanvas;
