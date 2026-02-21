import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { Avatar } from './Avatar';

interface ThreeSceneProps {
  isSpeaking: boolean;
}

export const ThreeScene: React.FC<ThreeSceneProps> = ({ isSpeaking }) => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-slate-900 to-slate-800">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        
        <Suspense fallback={null}>
          <group position={[0, -0.5, 0]}>
            <Avatar isSpeaking={isSpeaking} />
          </group>
          <ContactShadows 
            opacity={0.4} 
            scale={10} 
            blur={2} 
            far={4.5} 
            resolution={256} 
            color="#000000" 
          />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  );
};
