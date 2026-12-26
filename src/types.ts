export type RouteId =
  | 'dashboard'
  | 'report'
  | 'complaints'
  | 'track'
  | 'survey'
  | 'admin';

export type ComplaintCategory =
  | 'Pothole'
  | 'Road Crack'
  | 'Broken Road'
  | 'Waterlogging'
  | 'Missing Manhole Cover'
  | 'Other';

export type ComplaintSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type ComplaintStatus =
  | 'Submitted'
  | 'Verified'
  | 'Acknowledged'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export interface HistoryEntry {
  status: ComplaintStatus;
  timestamp: string;
  remarks: string;
}

export interface Complaint {
  id: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  roadName: string;
  description: string;
  lat: number;
  lng: number;
  photos: string[];
  reporterName?: string;
  reporterPhone?: string;
  status: ComplaintStatus;
  createdAt: string;
  rejectionReason?: string;
  history: HistoryEntry[];
}

export interface PublicComplaint extends Omit<Complaint, 'reporterName' | 'reporterPhone'> {}

export interface ComplaintDraft {
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  roadName: string;
  description: string;
  lat: number;
  lng: number;
  reporterName: string;
  reporterPhone: string;
}

export interface CompressedPhoto {
  name: string;
  dataUrl: string;
  sizeLabel: string;
}

export interface SurveyResponse {
  id: string;
  area: string;
  rating: number;
  topIssue: ComplaintCategory;
  commuteMode: 'Two-Wheeler' | 'Car' | 'Public Bus / Metro' | 'Walking / Cycling';
  frequency: 'Daily' | 'Weekly' | 'Occasionally';
  comments: string;
  createdAt: string;
}

export interface ComplaintStats {
  total: number;
  pendingReview: number;
  verified: number;
  acknowledged: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  byStatus: Record<ComplaintStatus, number>;
  byCategory: Record<ComplaintCategory, number>;
}
