export const APPLICATION_STATUS_FLOW = [
  'submitted',
  'viewed',
  'shortlisted',
  'interview',
  'rejected',
];

const LEGACY_STATUS_MAP = {
  pending: 'submitted',
  reviewed: 'viewed',
  accepted: 'shortlisted',
};

const STATUS_LABELS = {
  submitted: 'Submitted',
  viewed: 'Viewed',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  rejected: 'Rejected',
};

const STATUS_FILTER_GROUPS = {
  submitted: ['submitted', 'pending'],
  viewed: ['viewed', 'reviewed'],
  shortlisted: ['shortlisted', 'accepted'],
  interview: ['interview'],
  rejected: ['rejected'],
};

export const normalizeApplicationStatus = (status) => {
  if (!status) {
    return 'submitted';
  }

  if (LEGACY_STATUS_MAP[status]) {
    return LEGACY_STATUS_MAP[status];
  }

  if (APPLICATION_STATUS_FLOW.includes(status)) {
    return status;
  }

  return 'submitted';
};

export const getApplicationStatusLabel = (status) => {
  const normalizedStatus = normalizeApplicationStatus(status);
  return STATUS_LABELS[normalizedStatus] || normalizedStatus;
};

export const getApplicationStatusColor = (status, colors) => {
  const normalizedStatus = normalizeApplicationStatus(status);

  switch (normalizedStatus) {
    case 'submitted':
      return colors.accent;
    case 'viewed':
      return colors.primary;
    case 'shortlisted':
      return '#4CAF50';
    case 'interview':
      return colors.accentSecondary || colors.primary;
    case 'rejected':
      return colors.error;
    default:
      return colors.textTertiary;
  }
};

export const getApplicationStatusFilterOptions = () => [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'viewed', label: 'Viewed' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'rejected', label: 'Rejected' },
];

export const expandApplicationStatusFilter = (status) => {
  if (!status || status === 'all') {
    return null;
  }

  return STATUS_FILTER_GROUPS[status] || [status];
};

export const matchesApplicationStatusFilter = (status, filterKey) => {
  if (!filterKey || filterKey === 'all') {
    return true;
  }

  const expandedStatuses = expandApplicationStatusFilter(filterKey);
  return expandedStatuses?.includes(status);
};

export const getNextApplicationStatuses = (status) => {
  const normalizedStatus = normalizeApplicationStatus(status);

  switch (normalizedStatus) {
    case 'submitted':
      return ['viewed', 'shortlisted', 'rejected'];
    case 'viewed':
      return ['shortlisted', 'rejected'];
    case 'shortlisted':
      return ['interview', 'rejected'];
    case 'interview':
      return ['rejected'];
    default:
      return [];
  }
};

export const getApplicationStatusActionLabel = (status) => {
  switch (status) {
    case 'viewed':
      return 'Mark as Viewed';
    case 'shortlisted':
      return 'Shortlist';
    case 'interview':
      return 'Move to Interview';
    case 'rejected':
      return 'Reject';
    default:
      return getApplicationStatusLabel(status);
  }
};
