import { useSphere } from "@react-three/cannon";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

// Shared input state for both PC and Mobile
export const playerInputs = {
  forward: 0,
  backward: 0,
  left: 0,
  right: 0,
  jump: false,
  lookDeltaX: 0,
  lookDeltaY: 0,
};

const MOVE_SPEED = 5;
const JUMP_FORCE = 5;

export const Player = () => {
  const { camera, gl } = useThree();
  const [ref, api] = useSphere(() => ({
    mass: 1,
    type: "Dynamic",
    position: [0, 2, 45],
    args: [0.6],
    fixedRotation: true,
  }));

  const velocity = useRef([0, 0, 0]);
  useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api.velocity]);

  const pos = useRef([0, 0, 0]);
  useEffect(() => api.position.subscribe((p) => (pos.current = p)), [api.position]);

  // Handle Keyboard Inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyW") playerInputs.forward = 1;
      if (e.code === "KeyS") playerInputs.backward = 1;
      if (e.code === "KeyA") playerInputs.left = 1;
      if (e.code === "KeyD") playerInputs.right = 1;
      if (e.code === "Space") playerInputs.jump = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyW") playerInputs.forward = 0;
      if (e.code === "KeyS") playerInputs.backward = 0;
      if (e.code === "KeyA") playerInputs.left = 0;
      if (e.code === "KeyD") playerInputs.right = 0;
      if (e.code === "Space") playerInputs.jump = false;
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Use unique rotation state to avoid conflicts on mobile
  const rotation = useRef(new THREE.Euler(0, 0, 0, "YXZ"));

  useFrame((_state, delta) => {
    // Apply Look Deltas (Mobile Touch)
    if (playerInputs.lookDeltaX !== 0 || playerInputs.lookDeltaY !== 0) {
      rotation.current.y -= playerInputs.lookDeltaX * 0.005;
      rotation.current.x -= playerInputs.lookDeltaY * 0.005;
      rotation.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.current.x));
      camera.quaternion.setFromEuler(rotation.current);
      // Reset deltas after applying
      playerInputs.lookDeltaX = 0;
      playerInputs.lookDeltaY = 0;
    } else {
      // Sync our rotation ref with camera (in case PointerLockControls is active)
      rotation.current.copy(camera.rotation);
    }

    // Camera positioning
    camera.position.set(pos.current[0], pos.current[1] + 1.2, pos.current[2]);

    // Movement logic
    const direction = new THREE.Vector3();
    const fwd = playerInputs.forward - playerInputs.backward;
    const side = playerInputs.left - playerInputs.right;

    const frontVector = new THREE.Vector3(0, 0, -fwd);
    const sideVector = new THREE.Vector3(-side, 0, 0);

    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(MOVE_SPEED)
      .applyEuler(new THREE.Euler(0, rotation.current.y, 0));

    api.velocity.set(direction.x, velocity.current[1], direction.z);

    // Jump logic
    if (playerInputs.jump && Math.abs(velocity.current[1]) < 0.1) {
      api.velocity.set(velocity.current[0], JUMP_FORCE, velocity.current[2]);
    }
  });

  return (
    <mesh ref={ref as any}>
      <sphereGeometry args={[0.6]} />
      <meshStandardMaterial transparent opacity={0} />
    </mesh>
  );
};
