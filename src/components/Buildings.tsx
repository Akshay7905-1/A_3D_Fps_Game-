import { useBox, usePlane } from "@react-three/cannon";
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

const FloorPlane = () => {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, -0.01, 0],
    type: "Static",
  }));

  return (
    <mesh ref={ref as any} receiveShadow>
      <planeGeometry args={[1000, 1000]} />
      <meshStandardMaterial color="#444444" />
    </mesh>
  );
};

const GrassPlane = () => {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0.02, -80],
    type: "Static",
  }));

  return (
    <mesh ref={ref as any} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#228b22" />
    </mesh>
  );
};

interface BuildingProps {
  args: [number, number, number];
  position: [number, number, number];
  color?: string;
  label?: string;
}

const Building = ({ args, position, color = "#cccccc", label }: BuildingProps) => {
  const [ref] = useBox(() => ({
    type: "Static",
    args,
    position,
  }));

  return (
    <mesh ref={ref as any} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} />
      {label && (
        <mesh position={[0, args[1] / 2 + 0.1, 0]}>
           {/* Simple label placeholder or text could go here */}
        </mesh>
      )}
    </mesh>
  );
};

export const SchoolLayout = () => {
  return (
    <>
      {/* Ground Floor */}
      <FloorPlane />

      {/* Main Entrance Road */}
      <Building args={[6, 0.1, 30]} position={[0, 0.05, 35]} color="#333333" />

      {/* Office (Two rooms side-by-side on the left) */}
      <Building args={[10, 5, 15]} position={[-8, 2.5, 35]} color="#f0f0f0" />
      <Building args={[10, 5, 15]} position={[-8, 2.5, 20]} color="#f0f0f0" />

      {/* Main Building (Four Story) - Left of road area */}
      {/* 25m width, 50m length. Centered roughly past the office */}
      <Building args={[25, 16, 50]} position={[-20, 8, -10]} color="#dba05e" />
      
      {/* Central Corridor & Staircase placeholder logic */}
      <Building args={[3, 16, 40]} position={[-20, 8, -10]} color="#ffffff" /> {/* Corridor cutout visual */}

      {/* Main Gate */}
      <Building args={[1, 5, 1]} position={[-3.5, 2.5, 50]} color="red" />
      <Building args={[1, 5, 1]} position={[3.5, 2.5, 50]} color="red" />
      <Building args={[8, 1, 1]} position={[0, 5, 50]} color="blue" />

      {/* Big Square Ground - roughly 35m in front of main gate area */}
      {/* Positioned deeper in the scene */}
      <GrassPlane />

      {/* Road circling the ground (3 sides: front, left, right) */}
      <Building args={[110, 0.1, 5]} position={[0, 0.05, -30]} color="#333333" /> {/* Front */}
      <Building args={[5, 0.1, 110]} position={[-52, 0.05, -80]} color="#333333" /> {/* Left */}
      <Building args={[5, 0.1, 110]} position={[52, 0.05, -80]} color="#333333" /> {/* Right */}

      {/* Stage / Auditorium (Left side of ground) */}
      <Building args={[20, 10, 40]} position={[-75, 5, -80]} color="#8b0000" />

      {/* Huge Building with buses (Right side of ground) */}
      <Building args={[30, 20, 60]} position={[85, 10, -80]} color="#556b2f" />
      {/* Bus placeholders */}
      <Building args={[3, 4, 8]} position={[65, 2, -60]} color="yellow" />
      <Building args={[3, 4, 8]} position={[65, 2, -75]} color="yellow" />
      <Building args={[3, 4, 8]} position={[65, 2, -90]} color="yellow" />

      {/* Hostel (Back left of the ground) */}
      <Building args={[40, 25, 40]} position={[-75, 12.5, -140]} color="#4682b4" />

      {/* Boundary Walls */}
      <Building args={[1, 5, 400]} position={[-150, 2.5, 0]} color="#eeeeee" />
      <Building args={[1, 5, 400]} position={[150, 2.5, 0]} color="#eeeeee" />
      <Building args={[300, 5, 1]} position={[0, 2.5, -200]} color="#eeeeee" />
      <Building args={[300, 5, 1]} position={[0, 2.5, 200]} color="#eeeeee" />
    </>
  );
};
