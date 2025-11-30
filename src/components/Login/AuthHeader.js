// src/components/AuthHeader.jsx
import React, { useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserLock } from '@fortawesome/free-solid-svg-icons';

import { Particles } from '@tsparticles/react';
import { loadAll } from '@tsparticles/all';

import './AuthHeader.css'; // Optional if you have custom styles

const AuthHeader = () => {
  // Initialize particles engine using loadAll (recommended for full feature support)
  const particlesInit = useCallback(async (engine) => {
    await loadAll(engine);
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '60%', overflow: 'hidden' }}>
      {/* Particles Background */}
      {/* <Particles
        id="tsparticles-auth"
        init={particlesInit}
        options={{
          background: { color: '#000022' },
          fullScreen: true,
          fpsLimit: 60,
          particles: {
            color: { value: '#00ffff' },
            links: {
              enable: true,
              color: '#00ccff',
              distance: 150,
              opacity: 0.5,
              width: 1,
            },
            move: { enable: true, speed: 1 },
            number: { value: 40 },
            size: { value: 2 },
          },
        }}
        style={{ position: 'absolute', top: 0, left: 0 }}
      /> */}

      {/* Glowing Title */}
      <div
          style={{
              position: 'relative',
              zIndex: 5,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              borderRadius: '12px',
              padding: '10px 25px',
              background: 'linear-gradient(-45deg, #00ccff, #0066ff, #00ffcc, #33ccff)',
              backgroundSize: '400% 100%',
              animation: 'gradientShift 6s ease infinite',
              boxShadow: '0 0 20px rgba(0, 255, 255, 0.4)',
          }}
      >
        <FontAwesomeIcon
            icon={faUserLock}
            style={{ color: '#ffffff', marginLeft: 15, marginRight: 5, fontSize: '28px' }}
        />
        <span 
          style={{
              fontFamily: 'Orbitron, Roboto, sans-serif',
              color: '#ffffff',
              fontWeight: 900,
              fontSize: 'clamp(2.0rem, 2.5vw, 3rem)',
              textShadow: '0 0 10px #00ffff',
              letterSpacing: '3px',
              padding: 5,
              marginRight: 5,
              
          }}
        >
          Authentication
        </span>
      </div>
    </div>
  );
};

export default AuthHeader;
