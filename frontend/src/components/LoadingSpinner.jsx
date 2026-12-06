import React from 'react';
const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => (
  <div className="loading-container">
    <div className={`spinner ${size === 'sm' ? 'spinner-sm' : size === 'lg' ? 'spinner-lg' : ''}`}></div>
    {text && <p className="text-sm text-muted">{text}</p>}
  </div>
);
export default LoadingSpinner;

