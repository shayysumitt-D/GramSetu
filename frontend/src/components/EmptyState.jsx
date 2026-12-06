import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ icon, title = 'No data found', message = '', action, compact = false }) => {
  // Support both component and element
  let iconElement;
  if (!icon) {
    iconElement = <Inbox size={compact ? 32 : 48} />;
  } else if (React.isValidElement(icon)) {
    iconElement = icon;
  } else {
    iconElement = React.createElement(icon, { size: compact ? 32 : 48 });
  }

  return (
    <div className={`empty-state ${compact ? 'empty-state-compact' : ''}`}>
      <div className="empty-state-icon">{iconElement}</div>
      <h3 className="empty-state-title">{title}</h3>
      {message && <p className="empty-state-message">{message}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
