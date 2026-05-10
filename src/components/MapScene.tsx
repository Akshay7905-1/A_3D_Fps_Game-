import { Physics } from "@react-three/cannon";
import { PointerLockControls, Sky, Stars } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { SchoolLayout } from "./Buildings.tsx";
import { Player } from "./Player.tsx";
import { MobileControls } from "./MobileControls.tsx";

export const MapScene = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || ('ontouchstart' in window));
    };
    checkMobile();
  }, []);

  return (
    <div id="game-container" style={{ width: "100vw", height: "100vh", background: "black" }}>
      <Canvas shadows camera={{ fov: 45 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.4} />
        <pointLight position={[100, 100, 100]} castShadow intensity={0.8} />
        <directionalLight
          position={[-10, 20, 10]}
          castShadow
          intensity={1.0}
          shadow-camera-left={-100}
          shadow-camera-right={100}
          shadow-camera-top={100}
          shadow-camera-bottom={-100}
        />

        <Suspense fallback={null}>
          <Physics gravity={[0, -9.81, 0]}>
            <Player />
            <SchoolLayout />
          </Physics>
        </Suspense>

        {!isMobile && <PointerLockControls />}
      </Canvas>
      
      <MobileControls />

      {!isMobile && (
        <div
          id="crosshair"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "20px",
            height: "20px",
            border: "2px solid white",
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            opacity: 0.5,
          }}
        />
      )}

      <div
        id="instructions-ui"
        style={{
          position: "absolute",
          bottom: "20px",
          left: isMobile ? "50%" : "20px",
          transform: isMobile ? "translateX(-50%)" : "none",
          color: "white",
          background: "rgba(0,0,0,0.6)",
          padding: "10px 20px",
          borderRadius: "8px",
          fontFamily: "sans-serif",
          fontSize: isMobile ? "12px" : "14px",
          pointerEvents: "none",
          zIndex: 10,
          textAlign: "center"
        }}
      >
        <p><b>Oxford Model School Explorer</b></p>
        {!isMobile ? (
          <>
            <p>W, A, S, D to Move | SPACE to Jump</p>
            <p>CLICK to start / ESC to unlock</p>
          </>
        ) : (
          <p>Joystick (Left) to Move | Swipe (Right) to Look | Button to Jump</p>
        )}
      </div>
    </div>
  );
};
