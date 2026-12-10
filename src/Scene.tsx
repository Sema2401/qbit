import { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float} from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Complex } from './complex';
import * as THREE from 'three';
import Particles from './Particles';
import { Html } from '@react-three/drei';
import { useDroppable } from '@dnd-kit/core';
import { useEffect } from 'react';
import React from 'react';
import { useMemo } from 'react'

interface SceneProps {
    qubitState: Complex[];
    isEntangled: boolean;
    numQubits: number;
    qubitProbabilities: number[];
}

function DroppableQubit({ id, position }: {id: string, position: [number, number, number] }) {
    const { isOver, setNodeRef } = useDroppable({ id });
    return (
        <Html position={position} center>
            <div 
            ref={setNodeRef}
            style={{ 
                width: '140px', height: '140px',
                border: isOver ? '3px dashed #00ffff' : '3px dashed transparent',
                borderRadius: '50%',
                pointerEvents: 'all',
                boxShadow: isOver ? '0 0 20px rgba(0, 255, 255, 0.5)' : 'none',
                transition: 'all 0.2s ease'               
            }}
            />
        </Html>
    );
}

function Qubit({ position, color, probability, phaseAngle }: {position: [number, number, number], color: string, probability: number, phaseAngle: number}) {
    const [flash, setFlash] = useState(false);
    const meshRef = useRef<THREE.Mesh>(null);

    useEffect(() => {
        setFlash(true);
        const timer = setTimeout(() => setFlash(false), 200);
        return () => clearTimeout(timer);
    }, [probability]);

    useFrame((state) => {
        if (meshRef.current) {
            const scale = 1+Math.sin(state.clock.elapsedTime*3) * 0.05 * probability;
            const flashScale = flash ? 1.2 : 1.0;
            meshRef.current.scale.set(scale*flashScale, scale*flashScale, scale*flashScale);
            meshRef.current.rotation.y += 0.005;
            meshRef.current.rotation.x += 0.002;
        }
    });

    const currentOpacity = 0.3+probability*0.7;

    return (
        <mesh ref={meshRef} position={position}>
            <sphereGeometry args={[0.9, 64, 64]} />
            <meshPhysicalMaterial 
                color={color}
                emissive={color}
                emissiveIntensity={probability * 2.5} 
                roughness={0.1}
                metalness={0.1}
                transmission={0.9}
                thickness={1.5}
                ior={1.5}
                clearcoat={1}
                clearcoatRoughness={0.1}
                transparent
                opacity={currentOpacity}
            />
            <mesh>
                <sphereGeometry args={[0.91, 32, 32]} />
                <meshBasicMaterial 
                    color={color} 
                    wireframe={true} 
                    transparent={true} 
                    opacity={0.15 * probability + 0.05} 
                />
            </mesh>
        </mesh>
    );
} 

const generateRandomPositions = (total: number): [number, number, number][] => {
    const positions: [number, number, number][] = [];
    const minDistance = 2.2;
    const bounds = { x: 5, y: 3 };
    for(let i =0; i<total; i++) {
        let newPos: [number, number, number] = [0, 0, 0];
        let isValid = false;
        let attempts = 0;
        
        while (!isValid && attempts<50) {
            const x = (Math.random() - 0.5)*bounds.x*2;
            const y = (Math.random() - 0.5)*bounds.y*2;
            newPos = [x, y ,0];

            isValid = true;
            for (let j =0; j<positions.length; j++) {
                const dx = positions[j][0] - newPos[0];
                const dy = positions[j][1] - newPos[1];
                const distance = Math.sqrt(dx*dx + dy*dy);
                if (distance<minDistance) {
                    isValid = false;
                    break;
                }
            }
            attempts++;
        }
        if (!isValid) newPos = [(i- total/2)*minDistance, 0, 0];
        positions.push(newPos);
    }
    return positions;
};

export default function Scene({ qubitState, isEntangled, numQubits, qubitProbabilities   }: SceneProps) {
    const positions = useMemo(() => {
        if (numQubits === 2) {
            return [[-2.5, 0, 0], [2.5, 0, 0]] as [number, number, number][];
        }
        return generateRandomPositions(numQubits);
    }, [numQubits]);
    return (
        <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
            <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
                <ambientLight intensity={0.4} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} />
                <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                    {Array.from({ length: numQubits }).map((_, i) => {
                        const pos = positions[i];
                        const color = ['#00ffff', '#ff00ff', '#8800ff', '#00ff88', '#ffaa00', '#ff4444'][i%6];
                        const prob = qubitProbabilities[i] || 0;
                        return (
                            <React.Fragment key={i}>
                                <Particles position={pos} color={color} trigger={prob} />
                                <Qubit position={pos} color={color} probability={prob} phaseAngle={0} />
                                <DroppableQubit id={`qubit-${i}`} position={pos} />
                            </React.Fragment>
                        );
                    })}
                    {isEntangled && (
                        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI/2]}>
                            <cylinderGeometry args={[0.03, 0.03, 4.4, 32]} />
                            <meshStandardMaterial 
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={8}
                            />
                        </mesh>
                    )}
                    
                </Float> 

                <OrbitControls enableZoom={true} enablePan={false} enableRotate={true} /> 
                <EffectComposer>
                    <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={2} />
                </EffectComposer>
            </Canvas>
        </div>
    )
}