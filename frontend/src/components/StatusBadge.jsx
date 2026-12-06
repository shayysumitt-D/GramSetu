import React from 'react';
const labels = { submitted:'Submitted', under_review:'Under Review', additional_information_required:'Info Required', approved:'Approved', rejected:'Rejected', completed:'Completed', in_progress:'In Progress', resolved:'Resolved', draft:'Draft', published:'Published', normal:'Normal', important:'Important', urgent:'Urgent', low:'Low', medium:'Medium', high:'High' };
const StatusBadge = ({ status, type = 'status' }) => {
  if (!status) return null;
  const label = labels[status] || status.replace(/_/g, ' ');
  const cls = type === 'priority' ? `badge badge-priority-${status}` : `badge badge-${status}`;
  return <span className={cls}>{label}</span>;
};
export default StatusBadge;

