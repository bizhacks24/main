import React from 'react';
import './LoadingScreen.css'; // Import the CSS file

const LoadingScreen = () => {
    return (
        <div className="loading-container">
            {/* The spinner element */}
            <div className="spinner"></div>
            <p className="loading-text">Loading...</p>
        </div>
    );
};

export default LoadingScreen;