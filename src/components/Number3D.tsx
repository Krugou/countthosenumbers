import React from 'react';
import { Text } from '@react-three/drei';
import { animated } from '@react-spring/three';
import { Vector3 } from 'three';
// Bundled so the number never waits on (or fails with) a font CDN.
import interBold from '@fontsource/inter/files/inter-latin-700-normal.woff?url';
import { useNumberAnimation, useRotationAnimation } from '../utils/animations';

interface Number3DProps {
  number?: number;
  position: Vector3;
  isVisible: boolean;
  isActive?: boolean;
  fontSize?: number;
  color?: string;
  delay?: number;
}

export const Number3D: React.FC<Number3DProps> = ({
  number,
  position,
  isVisible,
  isActive = false,
  fontSize = 1,
  color = '#ffffff',
  delay = 0,
}) => {
  const { scale } = useNumberAnimation(isVisible, delay);
  const rotationY = useRotationAnimation(isActive);

  return (
    <animated.group position={position} rotation-y={rotationY} scale={scale}>
      <Text
        font={interBold}
        characters="0123456789"
        fontSize={fontSize}
        color={color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.05}
        outlineColor="#2563eb"
      >
        {number ?? ''}
      </Text>
    </animated.group>
  );
};
