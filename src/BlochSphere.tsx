import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function StateVector({ angle }: { angle: number }) {
        const arrowRef = useRef<THREE.Group>(null);

        useFrame(() => {
            if (arrowRef.current) {
                const targetAngle = THREE.MathUtils.degToRad(angle);
                const clampedAngle = THREE.MathUtils.clamp(targetAngle, -Math.PI, Math.PI);
                arrowRef.current.rotation.z = THREE.MathUtils.lerp(
                    arrowRef.current.rotation.z,
                    clampedAngle,
                    0.1
                );
            }
        });

        return (
            <group ref={arrowRef}>
                <mesh position={[0, 0.5, 0]}>
                    <cylinderGeometry args={[0.02, 0.02, 1, 16]} />
                    <meshStandardMaterial color='#ffffff' emissive='#ffffff' emissiveIntensity={2} /> 
                </mesh>
                <mesh position={[0, 1.05, 0]}>
                    <coneGeometry args={[0.08, 0.2, 16  ]} />
                    <meshStandardMaterial color='#ffffff' emissive='#ffffff' emissiveIntensity={2} />
                </mesh>
            </group>
        );
}

export default function BlochSphere({ angle }: { angle: number}) {
    return (
        <div style={{ width: '100%', height: '200px', position: 'relative'}}>
            <Canvas camera={{ position: [2, 2, 2], fov: 45}}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <mesh>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial 
                    color="#00ffff"
                    wireframe={true}
                    transparent
                    opacity={0.1}
                    />
                </mesh>
                <mesh>
                    <cylinderGeometry args={[0.005, 0.005, 2, 8]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
                </mesh>
                <StateVector angle={angle} />
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1} />
            </Canvas>
        </div>
    );
}