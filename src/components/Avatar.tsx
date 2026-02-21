import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Box, Cylinder, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarProps {
  isSpeaking: boolean;
  audioLevel?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ isSpeaking, audioLevel = 0 }) => {
  const headRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    if (headRef.current) {
      // Gentle breathing/idle movement
      headRef.current.position.y = Math.sin(t * 0.5) * 0.05;
      headRef.current.rotation.y = Math.sin(t * 0.2) * 0.1;
    }

    if (mouthRef.current) {
      if (isSpeaking) {
        // Mouth movement based on audio level or just random if not provided
        const scale = 0.1 + (audioLevel || Math.abs(Math.sin(t * 15))) * 0.5;
        mouthRef.current.scale.y = scale;
      } else {
        mouthRef.current.scale.y = 0.1;
      }
    }

    // Blinking
    const blink = Math.sin(t * 0.5) > 0.98 ? 0.1 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = blink;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = blink;
  });

  return (
    <group ref={headRef}>
      {/* Head */}
      <Sphere args={[1, 32, 32]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#f5d0c0" />
      </Sphere>

      {/* Eyes */}
      <Sphere ref={leftEyeRef} args={[0.1, 16, 16]} position={[-0.35, 0.2, 0.85]}>
        <meshStandardMaterial color="#111" />
      </Sphere>
      <Sphere ref={rightEyeRef} args={[0.1, 16, 16]} position={[0.35, 0.2, 0.85]}>
        <meshStandardMaterial color="#111" />
      </Sphere>

      {/* Mouth */}
      <Box ref={mouthRef} args={[0.4, 0.2, 0.1]} position={[0, -0.4, 0.9]}>
        <meshStandardMaterial color="#800" />
      </Box>

      {/* Hair (Stylized) */}
      <Box args={[1.1, 0.5, 1.1]} position={[0, 0.6, 0]}>
        <meshStandardMaterial color="#222" />
      </Box>

      {/* Body / Suit */}
      <Cylinder args={[0.8, 1.2, 2, 32]} position={[0, -1.5, 0]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Cylinder>
      
      {/* Tie */}
      <Box args={[0.2, 0.8, 0.1]} position={[0, -1.2, 1.1]}>
        <meshStandardMaterial color="#c00" />
      </Box>
    </group>
  );
};
