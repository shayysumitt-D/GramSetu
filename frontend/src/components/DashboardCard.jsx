import React from 'react';
import { Link } from 'react-router-dom';

const COLOR_MAP = {
  '#1a5c38': 'stat-icon-green',
  '#15803d': 'stat-icon-green',
  '#e8821e': 'stat-icon-orange',
  '#ea580c': 'stat-icon-orange',
  '#7c3aed': 'stat-icon-purple',
  '#2563eb': 'stat-icon-blue',
  '#dc2626': 'stat-icon-red',
  '#0891b2': 'stat-icon-teal',
};

const DashboardCard = ({ icon, value, title, label, color, colorClass, link }) => {
  const displayLabel = label || title || '';
  const cls = colorClass || (color ? COLOR_MAP[color] : 'stat-icon-green') || 'stat-icon-green';
  // icon can be a React element (JSX) or a component
  const iconElement = React.isValidElement(icon) ? icon : (icon ? React.createElement(icon, { size: 22 }) : null);

  const content = (
    <div className="stat-card">
      <div className={`stat-icon ${cls}`}>{iconElement}</div>
      <div>
        <div className="stat-value">{value ?? '–'}</div>
        <div className="stat-label">{displayLabel}</div>
      </div>
    </div>
  );

  if (link) {
    return <Link to={link} style={{ textDecoration: 'none', display: 'block' }}>{content}</Link>;
  }
  return content;
};

export default DashboardCard;
