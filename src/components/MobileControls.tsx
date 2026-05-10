import React, { useEffect, useRef, useState } from "react";
import { playerInputs } from "./Player.tsx";

export const MobileControls = () => {
  const [isMobile, setIsMobile] = useState(false);
  const joystickRef = useRef<HTMLDivElement>(null);
  const joystickStickRef = useRef<HTMLDivElement>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || ('ontouchstart' in window));
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Handle Joystick (Movement)
  const handleJoystickTouchMove = (e: React.TouchEvent) => {
    if (!joystickRef.current || !joystickStickRef.current) return;
    const touch = e.touches[0];
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = rect.width / 2;

    const angle = Math.atan2(dy, dx);
    const cappedDist = Math.min(dist, maxDist);

    const moveX = cappedDist * Math.cos(angle);
    const moveY = cappedDist * Math.sin(angle);

    joystickStickRef.current.style.transform = `translate(${moveX}px, ${moveY}px)`;

    // Map to player inputs (-1 to 1)
    const normalizedX = moveX / maxDist;
    const normalizedY = moveY / maxDist;

    // Y is forward/backward in our world (inverted standard joystick Y)
    playerInputs.forward = normalizedY < -0.2 ? -normalizedY : 0;
    playerInputs.backward = normalizedY > 0.2 ? normalizedY : 0;
    playerInputs.left = normalizedX < -0.2 ? -normalizedX : 0;
    playerInputs.right = normalizedX > 0.2 ? normalizedX : 0;
  };

  const handleJoystickEnd = () => {
    if (joystickStickRef.current) {
      joystickStickRef.current.style.transform = `translate(0px, 0px)`;
    }
    playerInputs.forward = 0;
    playerInputs.backward = 0;
    playerInputs.left = 0;
    playerInputs.right = 0;
  };

  // Handle Right Side Touch (Look Around)
  const handleLookTouchStart = (e: React.TouchEvent) => {
    // Only if touching right half of screen
    const touch = e.touches[0];
    if (touch.clientX > window.innerWidth / 2) {
      touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleLookTouchMove = (e: React.TouchEvent) => {
    if (!touchStartPos.current) return;
    const touch = e.touches[0];
    
    // Sensitivity
    const dx = (touch.clientX - touchStartPos.current.x) * 1.5;
    const dy = (touch.clientY - touchStartPos.current.y) * 1.5;

    playerInputs.lookDeltaX = dx;
    playerInputs.lookDeltaY = dy;

    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookTouchEnd = () => {
    touchStartPos.current = null;
  };

  if (!isMobile) return null;

  return (
    <div 
      style={{ 
        position: "fixed", 
        top: 0, 
        left: 0, 
        width: "100%", 
        height: "100%", 
        pointerEvents: "auto",
        zIndex: 1000,
        touchAction: "none"
      }}
      onTouchStart={handleLookTouchStart}
      onTouchMove={handleLookTouchMove}
      onTouchEnd={handleLookTouchEnd}
    >
      {/* Joystick Area */}
      <div
        ref={joystickRef}
        style={{
          position: "absolute",
          bottom: "40px",
          left: "40px",
          width: "120px",
          height: "120px",
          background: "rgba(255,255,255,0.2)",
          borderRadius: "50%",
          pointerEvents: "auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid rgba(255,255,255,0.4)"
        }}
        onTouchMove={handleJoystickTouchMove}
        onTouchEnd={handleJoystickEnd}
      >
        <div
          ref={joystickStickRef}
          style={{
            width: "50px",
            height: "50px",
            background: "white",
            borderRadius: "50%",
            transition: "transform 0.05s linear"
          }}
        />
      </div>

      {/* Jump Button */}
      <div
        style={{
          position: "absolute",
          bottom: "60px",
          right: "40px",
          width: "80px",
          height: "80px",
          background: "rgba(255,255,255,0.3)",
          borderRadius: "50%",
          pointerEvents: "auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontWeight: "bold",
          fontSize: "14px",
          userSelect: "none",
          border: "2px solid rgba(255,255,255,0.5)"
        }}
        onTouchStart={() => { playerInputs.jump = true; }}
        onTouchEnd={() => { playerInputs.jump = false; }}
      >
        JUMP
      </div>
    </div>
  );
};
