import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticlesProps {
    position: [number, number, number];
    color: string;
    trigger: number;
}

export default function Particles({ position, color, trigger }: ParticlesProps) {
    const pointsRef = useRef<THREE.Points>(null);
    const lastTrigger = useRef(0);

    const particleTexture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 32, 32);
        }
        return new THREE.CanvasTexture(canvas);
    }, []);

    const particles = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const temp = [];
        for (let i=0; i<50; i++) {
            temp.push({
                velocity: new THREE.Vector3(
                    (Math.random()-0.5)*0.8,
                    (Math.random()-0.5)*0.8,
                    (Math.random()-0.5)*0.8
                ),
                life: 0,
            });
        }
        return temp;
    }, []);

    useFrame(() => {
        if (pointsRef.current) {
            const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
            for (let i=0; i<50; i++) {
                if (particles[i].life>0){
                    positions[i*3] += particles[i].velocity.x*0.1;
                    positions[i*3+1] += particles[i].velocity.y*0.1;
                    positions[i*3+2] += particles[i].velocity.z*0.1;
                    particles[i].life -= 0.02;
                    particles[i].velocity.multiplyScalar(0.96);
                } else {
                    positions[i*3] = 9999;
                    positions[i*3+1] = 9999;
                    positions[i*3+2] = 9999;
                }
            }
            pointsRef.current.geometry.attributes.position.needsUpdate = true;
        }
    });

    useEffect(() => {
        const now = Date.now();
        if (now - lastTrigger.current < 300) return;
        lastTrigger.current = now;
        particles.forEach((particle, index) => {
            particle.life = 1.0;
            particle.velocity.set(
                (Math.random()-0.5)*0.8,
                (Math.random()-0.5)*0.8,
                (Math.random()-0.5)*0.8
            );
            if (pointsRef.current) {
                const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
                const theta = Math.random()*Math.PI*2;
                const phi = Math.acos((Math.random()*2)-1);
                const r = 1.2;
                positions[index*3] = r*Math.sin(phi)*Math.cos(theta);
                positions[index*3+1] = r*Math.sin(phi)*Math.sin(theta);
                positions[index*3+2] = r*Math.cos(phi);
            }
        });
    }, [trigger]);

    return(
        <points ref={pointsRef} position={position}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[new Float32Array(50*3), 3]}/>
            </bufferGeometry>
            <pointsMaterial 
            size={0.4}
            color={color}
            map={particleTexture}
            transparent
            opacity={1}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            alphaTest={0.01}
            />
        </points>
    );
}