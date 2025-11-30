import React from 'react';

const DiamondPattern = () => {
  const svgPattern = `
    <svg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 50 50'>
      <path d='M25 0 L50 25 L25 50 L0 25 Z' fill='none' stroke='limegreen' stroke-width='1' stroke-opacity='0.15' />
    </svg>
  `;

  const encodedSVG = encodeURIComponent(svgPattern.trim());

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#0f1c17',
        backgroundImage: `url("data:image/svg+xml,${encodedSVG}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '50px 50px',
        // zIndex: -1,
      }}
    />
  );
};

export default DiamondPattern;
