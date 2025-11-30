import React from 'react';
import './hexBackground.css'; // make sure the path is correct

const HomePage = () => {
  return (
    <div>
      <div className="hex-background"></div>
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Your dashboard content here */}
        <h1 style={{ color: '#fff' }}>Welcome to Your Dashboard</h1>
      </div>
    </div>
  );
};

export default HomePage;
