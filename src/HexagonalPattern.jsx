// import React from 'react';

// const HexPattern = () => {
//   const svgPattern = `
//     <svg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'>
//       <defs>
//         <pattern id='hex' patternUnits='userSpaceOnUse' width='60' height='52' patternTransform='scale(1)'>
//           <polygon points='30,0 60,15 60,37 30,52 0,37 0,15' 
//             stroke='limegreen' stroke-width='1' fill='none' stroke-opacity='0.08' />
//         </pattern>
//       </defs>
//       <rect width='100%' height='100%' fill='url(#hex)' />
//     </svg>
//   `.trim();

//   const encodedSVG = encodeURIComponent(svgPattern);

//   return (
//     <div
//       style={{
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         width: '100vw',
//         height: '100vh',
//         backgroundColor: '#0f1c17',
//         backgroundImage: `url("data:image/svg+xml,${encodedSVG}")`,
//         backgroundRepeat: 'repeat',
//         backgroundSize: '60px 52px',
//        // zIndex: -1,
//       }}
//     />
//   );
// };

// export default HexPattern;



// import React from 'react';

// const HexPattern = () => {
//   const hexSize = 40; // hexagon width (in pixels)
//   const hexHeight = Math.sqrt(3) * hexSize; // ≈ 51.96
//   const patternWidth = 3 * hexSize;
//   const patternHeight = hexHeight;

//   const svg = `
//     <svg xmlns="http://www.w3.org/2000/svg" width="${patternWidth}" height="${patternHeight}">
//       <defs>
//         <pattern id="hexPattern" width="${patternWidth}" height="${patternHeight}" patternUnits="userSpaceOnUse">
//           ${createHexRow(hexSize, hexHeight)}
//           ${createHexRow(hexSize, hexHeight, hexSize * 1.5, hexHeight / 2)}
//         </pattern>
//       </defs>
//       <rect width="100%" height="100%" fill="url(#hexPattern)" />
//     </svg>
//   `;

//   const encoded = encodeURIComponent(svg.trim());

//   return (
  
//    <div
//     style={{
//       position: 'fixed',
//       top: 100,
//       left: 0,
//       width: '100vw',
//       height: '100vh',
//       background: 'linear-gradient(135deg, #09203f 0%, #537895 100%)', // 🔥 Your custom gradient
//       zIndex: -102,
//     }}
//   >

  
//         <div
//               style={{
//                 position: 'fixed',
//                 top: 0,
//                 left: 0,
//                 width: '100vw',
//                 height: '100vh',
//                 backgroundColor: '#0f1c17',
//                 backgroundImage: `url("data:image/svg+xml,${encoded}")`,
//                 backgroundRepeat: 'repeat',
//                 backgroundSize: `${patternWidth}px ${patternHeight}px`,
//                zIndex: -101,
//               }}
//             />

//         </div>
//   );
// };




// // Helper: generate hex row
// function createHexRow(size, height, offsetX = 0, offsetY = 0) {
//   const dx = size / 2;
//   const dy = height / 2;

//   const points = [
//     [dx, 0],
//     [dx + size, 0],
//     [2 * size, dy],
//     [dx + size, height],
//     [dx, height],
//     [0, dy]
//   ]
//     .map(([x, y]) => `${x + (offsetX || 0)},${y + (offsetY || 0)}`)
//     .join(' ');

//   return `<polygon points="${points}" stroke="limegreen" stroke-opacity="0.08" fill="none" stroke-width="1" />`;
// }




// export default HexPattern;


import React from 'react';

const HexPattern = () => {
  const hexSize = 80;
  const hexHeight = Math.sqrt(3) * hexSize;
  const patternWidth = 3 * hexSize;
  const patternHeight = hexHeight;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${patternWidth}" height="${patternHeight}">
      <defs>
        <pattern id="hexPattern" width="${patternWidth}" height="${patternHeight}" patternUnits="userSpaceOnUse">
          ${createHexRow(hexSize, hexHeight)}
          ${createHexRow(hexSize, hexHeight, hexSize * 1.5, hexHeight / 2)}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hexPattern)" />
    </svg>
  `.trim();

  const encoded = encodeURIComponent(svg);

  return (
    <>
      {/* Gradient background layer */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'linear-gradient(135deg, #09203f 0%, #537895 100%)',
          zIndex: -102,
        }}
      />

      {/* Hex grid layer */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundImage: `url("data:image/svg+xml,${encoded}")`,
          backgroundRepeat: 'repeat',
          backgroundSize: `${patternWidth}px ${patternHeight}px`,
          backgroundColor: 'transparent',
          zIndex: -101,
        }}
      />
    </>
  );
};

function createHexRow(size, height, offsetX = 0, offsetY = 0) {
  const dx = size / 2;
  const dy = height / 2;

  const points = [
    [dx, 0],
    [dx + size, 0],
    [2 * size, dy],
    [dx + size, height],
    [dx, height],
    [0, dy]
  ]
    .map(([x, y]) => `${x + (offsetX || 0)},${y + (offsetY || 0)}`)
    .join(' ');

  return `<polygon 
    points="${points}" 
    stroke="limegreen" 
    stroke-opacity="0.08" 
    fill="none" 
    stroke-width="25"
  >
    <animate 
      attributeName="stroke-opacity" 
      values="0.08;0.2;0.08" 
      dur="6s" 
      repeatCount="indefinite" 
    />
  </polygon>`;
}



export default HexPattern;
