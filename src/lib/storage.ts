import type {
  Complaint,
  ComplaintCategory,
  ComplaintDraft,
  ComplaintSeverity,
  ComplaintStats,
  ComplaintStatus,
  CompressedPhoto,
  PublicComplaint,
  SurveyResponse,
} from '../types';

export const BRAND_LOGO_URL = '/src/assets/images/fixmyroad_logo_1798296009617.jpg';
const POTHOLE_IMG = '/src/assets/images/pothole_sample_1798296009720.jpg';
const MANHOLE_IMG = '/src/assets/images/manhole_sample_1798296011770.jpg';
const WATERLOGGING_IMG = '/src/assets/images/waterlogging_sample_1798296011087.jpg';
const CRACK_IMG = '/src/assets/images/crack_sample_1798296011752.jpg';

const COMPLAINTS_KEY = 'fixmyroad_complaints_v2';
const SEEDED_KEY = 'fixmyroad_seeded_v2';
const SURVEYS_KEY = 'fixmyroad_surveys_v1';
const DB_NAME = 'FixMyRoadMediaDB';
const DB_VERSION = 1;
const PHOTO_STORE = 'photos';

export const VALID_CATEGORIES: ComplaintCategory[] = [
  'Pothole',
  'Road Crack',
  'Broken Road',
  'Waterlogging',
  'Missing Manhole Cover',
  'Other',
];

export const VALID_SEVERITIES: ComplaintSeverity[] = ['Low', 'Medium', 'High', 'Critical'];

export const VALID_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'Verified',
  'Acknowledged',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const WORKFLOW_STEPS: ComplaintStatus[] = [
  'Submitted',
  'Verified',
  'Acknowledged',
  'In Progress',
  'Resolved',
];

export const ALLOWED_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  Submitted: ['Verified', 'Rejected'],
  Verified: ['Acknowledged'],
  Acknowledged: ['In Progress'],
  'In Progress': ['Resolved'],
  Resolved: [],
  Rejected: [],
};

let memoryComplaints: Complaint[] | null = null;
let memorySurveys: SurveyResponse[] | null = null;
const memoryPhotos: Record<string, string> = {};
let storageWarningMessage = '';

export function getStorageWarning(): string {
  return storageWarningMessage;
}

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__fmr_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    storageWarningMessage =
      'Browser storage is unavailable in this environment. Changes are kept for this session only.';
    return false;
  }
}

function openPhotoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = (event) => {
        resolve((event.target as IDBOpenDBRequest).result);
      };
      req.onerror = () => {
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    } catch (err) {
      reject(err);
    }
  });
}

async function savePhotoRecord(photoRecord: {
  id: string;
  complaintId: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}): Promise<string> {
  memoryPhotos[photoRecord.id] = photoRecord.dataUrl;
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.put(photoRecord);
      req.onsuccess = () => resolve(photoRecord.id);
      req.onerror = () => reject(req.error);
    });
  } catch {
    storageWarningMessage =
      'Photo storage is restricted in this browser context; uploaded photos stay in session memory.';
    return photoRecord.id;
  }
}

export async function getPhotoDataUrl(photoRef: string | undefined): Promise<string | null> {
  if (!photoRef) return null;
  if (
    photoRef.startsWith('/src/') ||
    photoRef.startsWith('http') ||
    photoRef.startsWith('data:')
  ) {
    return photoRef;
  }
  if (memoryPhotos[photoRef]) {
    return memoryPhotos[photoRef];
  }
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.get(photoRef);
      req.onsuccess = () => {
        resolve(req.result ? (req.result.dataUrl as string) : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return memoryPhotos[photoRef] || null;
  }
}

export function compressImageFile(file: File): Promise<CompressedPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxWidth = 1024;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image compression failed.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        const approxKb = Math.round((dataUrl.length * 0.75) / 1024);
        resolve({
          name: file.name,
          dataUrl,
          sizeLabel: `${approxKb} KB`,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function createSampleComplaints(): Complaint[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'FMR-00001',
      category: 'Pothole',
      severity: 'Critical',
      roadName: 'MG Road near Metro Pillar 42',
      description:
        'Deep pothole spanning 1.2m across the left lane causing sudden braking and two-wheeler skids during peak traffic.',
      lat: 12.9756,
      lng: 77.6066,
      photos: [POTHOLE_IMG],
      reporterName: 'Aarav Sharma',
      reporterPhone: '9845011223',
      status: 'In Progress',
      createdAt: new Date(now - 6 * day).toISOString(),
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 6 * day).toISOString(),
          remarks: 'Citizen report submitted with geotagged photo.',
        },
        {
          status: 'Verified',
          timestamp: new Date(now - 5 * day).toISOString(),
          remarks: 'Verified by Ward 14 Junior Engineer.',
        },
        {
          status: 'Acknowledged',
          timestamp: new Date(now - 3 * day).toISOString(),
          remarks: 'Assigned to Zone B Asphalt Maintenance Crew.',
        },
        {
          status: 'In Progress',
          timestamp: new Date(now - 1 * day).toISOString(),
          remarks: 'Barricades placed; hot-mix patching scheduled tonight.',
        },
      ],
    },
    {
      id: 'FMR-00002',
      category: 'Missing Manhole Cover',
      severity: 'Critical',
      roadName: 'Indiranagar 100 Feet Road Junction',
      description:
        'Damaged and sunken storm drain manhole cover leaving an exposed hazard near the pedestrian crossing.',
      lat: 12.9719,
      lng: 77.6412,
      photos: [MANHOLE_IMG],
      reporterName: 'Priya Nair',
      reporterPhone: '9900123456',
      status: 'Verified',
      createdAt: new Date(now - 4 * day).toISOString(),
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 4 * day).toISOString(),
          remarks: 'Citizen report submitted.',
        },
        {
          status: 'Verified',
          timestamp: new Date(now - 3 * day).toISOString(),
          remarks: 'Confirmed high-priority safety hazard on site.',
        },
      ],
    },
    {
      id: 'FMR-00003',
      category: 'Waterlogging',
      severity: 'High',
      roadName: 'Silk Board Service Road East',
      description:
        'Severe rainwater stagnation over 40 metres due to blocked roadside storm drain inlet.',
      lat: 12.9177,
      lng: 77.6238,
      photos: [WATERLOGGING_IMG],
      reporterName: 'Karthik Rao',
      reporterPhone: '9886045678',
      status: 'Resolved',
      createdAt: new Date(now - 10 * day).toISOString(),
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 10 * day).toISOString(),
          remarks: 'Citizen report submitted.',
        },
        {
          status: 'Verified',
          timestamp: new Date(now - 9 * day).toISOString(),
          remarks: 'Drainage blockage verified.',
        },
        {
          status: 'Acknowledged',
          timestamp: new Date(now - 8 * day).toISOString(),
          remarks: 'Desilting unit dispatched.',
        },
        {
          status: 'In Progress',
          timestamp: new Date(now - 7 * day).toISOString(),
          remarks: 'Storm drain desilted and water pumped.',
        },
        {
          status: 'Resolved',
          timestamp: new Date(now - 5 * day).toISOString(),
          remarks: 'Road cleared and drainage flow restored.',
        },
      ],
    },
    {
      id: 'FMR-00004',
      category: 'Road Crack',
      severity: 'Medium',
      roadName: 'Jayanagar 4th Block, 11th Main',
      description:
        'Extensive alligator cracking along the bus stop bay that is beginning to break into loose gravel.',
      lat: 12.9255,
      lng: 77.5838,
      photos: [CRACK_IMG],
      reporterName: 'Meera Iyer',
      reporterPhone: '9740098765',
      status: 'Acknowledged',
      createdAt: new Date(now - 3 * day).toISOString(),
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 3 * day).toISOString(),
          remarks: 'Citizen report submitted.',
        },
        {
          status: 'Verified',
          timestamp: new Date(now - 2 * day).toISOString(),
          remarks: 'Surface deterioration verified.',
        },
        {
          status: 'Acknowledged',
          timestamp: new Date(now - 1 * day).toISOString(),
          remarks: 'Included in Ward 16 resurfacing batch.',
        },
      ],
    },
    {
      id: 'FMR-00005',
      category: 'Broken Road',
      severity: 'High',
      roadName: 'Koramangala 80 Feet Road',
      description:
        'Unrepaired utility trench cut across two lanes leaving uneven concrete edges.',
      lat: 12.9352,
      lng: 77.6245,
      photos: [POTHOLE_IMG],
      reporterName: 'Rohan Deshmukh',
      reporterPhone: '9845512390',
      status: 'Submitted',
      createdAt: new Date(now - 1 * day).toISOString(),
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 1 * day).toISOString(),
          remarks: 'Citizen report submitted awaiting review.',
        },
      ],
    },
    {
      id: 'FMR-00006',
      category: 'Pothole',
      severity: 'Low',
      roadName: 'Malleshwaram 8th Cross',
      description: 'Minor shallow depression near residential gate.',
      lat: 13.0031,
      lng: 77.5643,
      photos: [CRACK_IMG],
      reporterName: 'Ananya Kulkarni',
      reporterPhone: '9980033445',
      status: 'Rejected',
      createdAt: new Date(now - 8 * day).toISOString(),
      rejectionReason: 'Duplicate of existing scheduled maintenance ticket in Ward 7.',
      history: [
        {
          status: 'Submitted',
          timestamp: new Date(now - 8 * day).toISOString(),
          remarks: 'Citizen report submitted.',
        },
        {
          status: 'Rejected',
          timestamp: new Date(now - 7 * day).toISOString(),
          remarks: 'Rejected: Duplicate of existing scheduled maintenance ticket in Ward 7.',
        },
      ],
    },
  ];
}

function createSampleSurveys(): SurveyResponse[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'SRV-101',
      area: 'MG Road & Central',
      rating: 3,
      topIssue: 'Pothole',
      commuteMode: 'Two-Wheeler',
      frequency: 'Daily',
      comments: 'Service lanes near metro construction need faster resurfacing after rains.',
      createdAt: new Date(now - 5 * day).toISOString(),
    },
    {
      id: 'SRV-102',
      area: 'Indiranagar',
      rating: 2,
      topIssue: 'Missing Manhole Cover',
      commuteMode: 'Walking / Cycling',
      frequency: 'Daily',
      comments: 'Footpath slab alignment and drain covers near 100ft road crossings need urgent inspection.',
      createdAt: new Date(now - 4 * day).toISOString(),
    },
    {
      id: 'SRV-103',
      area: 'Silk Board & HSR',
      rating: 3,
      topIssue: 'Waterlogging',
      commuteMode: 'Public Bus / Metro',
      frequency: 'Daily',
      comments: 'Storm drain desilting helped reduce standing water on the east service road.',
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      id: 'SRV-104',
      area: 'Jayanagar',
      rating: 4,
      topIssue: 'Road Crack',
      commuteMode: 'Car',
      frequency: 'Weekly',
      comments: 'Most residential lanes are smooth, though bus stop bays show heavy cracking.',
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];
}

function loadComplaints(): Complaint[] {
  if (isLocalStorageAvailable()) {
    try {
      const seeded = window.localStorage.getItem(SEEDED_KEY);
      const raw = window.localStorage.getItem(COMPLAINTS_KEY);
      if (!seeded && !raw) {
        const samples = createSampleComplaints();
        window.localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(samples));
        window.localStorage.setItem(SEEDED_KEY, 'true');
        return samples;
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as Complaint[];
      }
      return [];
    } catch {
      storageWarningMessage = 'Could not read saved complaints. Using temporary session data.';
    }
  }
  if (memoryComplaints === null) {
    memoryComplaints = createSampleComplaints();
  }
  return memoryComplaints;
}

function saveComplaints(list: Complaint[]): boolean {
  memoryComplaints = list;
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(list));
      window.localStorage.setItem(SEEDED_KEY, 'true');
      return true;
    } catch {
      storageWarningMessage = 'Browser storage quota exceeded or blocked. Data could not be persisted.';
      return false;
    }
  }
  return true;
}

export function getComplaints(): Complaint[] {
  return loadComplaints()
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getPublicComplaint(c: Complaint): PublicComplaint {
  const { reporterName: _name, reporterPhone: _phone, ...rest } = c;
  return rest;
}

export function getComplaintById(id: string): Complaint | null {
  if (!id) return null;
  const normalized = id.trim().toUpperCase();
  return loadComplaints().find((c) => c.id.toUpperCase() === normalized) || null;
}

export function isValidComplaintIdFormat(id: string): boolean {
  return /^FMR-\d{5}$/i.test((id || '').trim());
}

function generateNextComplaintId(): string {
  const list = loadComplaints();
  let maxNum = 0;
  list.forEach((c) => {
    const m = /^FMR-(\d+)$/i.exec(c.id);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return `FMR-${String(maxNum + 1).padStart(5, '0')}`;
}

function haversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findDuplicateNearby(
  category: ComplaintCategory,
  lat: number,
  lng: number,
  radiusMeters = 50
): Complaint | null {
  const list = loadComplaints();
  return (
    list.find((c) => {
      if (c.status === 'Resolved' || c.status === 'Rejected') return false;
      if (c.category !== category) return false;
      return haversineDistanceMeters(lat, lng, c.lat, c.lng) <= radiusMeters;
    }) || null
  );
}

export async function addComplaint(
  payload: ComplaintDraft,
  compressedPhotos: CompressedPhoto[]
): Promise<Complaint> {
  const list = loadComplaints();
  const id = generateNextComplaintId();
  const nowIso = new Date().toISOString();

  const photoRefs: string[] = [];
  for (let i = 0; i < compressedPhotos.length; i++) {
    const photoId = `${id}_photo_${i + 1}_${Date.now()}`;
    await savePhotoRecord({
      id: photoId,
      complaintId: id,
      name: compressedPhotos[i].name,
      dataUrl: compressedPhotos[i].dataUrl,
      createdAt: nowIso,
    });
    photoRefs.push(photoId);
  }

  const newComplaint: Complaint = {
    id,
    category: payload.category,
    severity: payload.severity,
    roadName: payload.roadName.trim(),
    description: payload.description.trim(),
    lat: Number(payload.lat),
    lng: Number(payload.lng),
    photos: photoRefs,
    reporterName: payload.reporterName.trim(),
    reporterPhone: payload.reporterPhone.trim(),
    status: 'Submitted',
    createdAt: nowIso,
    history: [
      {
        status: 'Submitted',
        timestamp: nowIso,
        remarks: `Citizen report submitted with ${photoRefs.length} geotagged photograph(s).`,
      },
    ],
  };

  list.unshift(newComplaint);
  if (!saveComplaints(list)) {
    throw new Error('Unable to save complaint to browser storage.');
  }
  return newComplaint;
}

export function getAllowedNextStatuses(currentStatus: ComplaintStatus): ComplaintStatus[] {
  return ALLOWED_TRANSITIONS[currentStatus] ? [...ALLOWED_TRANSITIONS[currentStatus]] : [];
}

export function updateComplaintStatus(
  id: string,
  newStatus: ComplaintStatus,
  remarks: string
): { ok: true; complaint: Complaint } | { ok: false; error: string } {
  const list = loadComplaints();
  const idx = list.findIndex((c) => c.id.toUpperCase() === id.trim().toUpperCase());
  if (idx === -1) {
    return { ok: false, error: 'Complaint not found.' };
  }
  const complaint = list[idx];
  const allowed = getAllowedNextStatuses(complaint.status);
  if (!allowed.includes(newStatus)) {
    return {
      ok: false,
      error: `Invalid status transition from "${complaint.status}" to "${newStatus}".`,
    };
  }
  const cleanRemarks = remarks.trim();
  if (newStatus === 'Rejected' && !cleanRemarks) {
    return { ok: false, error: 'A rejection reason is required before rejecting a complaint.' };
  }

  const nowIso = new Date().toISOString();
  const updated: Complaint = {
    ...complaint,
    status: newStatus,
    rejectionReason: newStatus === 'Rejected' ? cleanRemarks : complaint.rejectionReason,
    history: [
      ...(complaint.history || []),
      {
        status: newStatus,
        timestamp: nowIso,
        remarks: cleanRemarks || `Status updated to ${newStatus} by Administrator.`,
      },
    ],
  };

  list[idx] = updated;
  saveComplaints(list);
  return { ok: true, complaint: updated };
}

export function getStats(listInput?: Complaint[]): ComplaintStats {
  const list = listInput ?? loadComplaints();
  const byStatus: Record<ComplaintStatus, number> = {
    Submitted: 0,
    Verified: 0,
    Acknowledged: 0,
    'In Progress': 0,
    Resolved: 0,
    Rejected: 0,
  };
  const byCategory: Record<ComplaintCategory, number> = {
    Pothole: 0,
    'Road Crack': 0,
    'Broken Road': 0,
    Waterlogging: 0,
    'Missing Manhole Cover': 0,
    Other: 0,
  };

  list.forEach((c) => {
    byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
  });

  return {
    total: list.length,
    pendingReview: byStatus.Submitted,
    verified: byStatus.Verified,
    acknowledged: byStatus.Acknowledged,
    inProgress: byStatus['In Progress'],
    resolved: byStatus.Resolved,
    rejected: byStatus.Rejected,
    byStatus,
    byCategory,
  };
}

export function getSurveyResponses(): SurveyResponse[] {
  if (isLocalStorageAvailable()) {
    try {
      const raw = window.localStorage.getItem(SURVEYS_KEY);
      if (!raw) {
        const seeded = createSampleSurveys();
        window.localStorage.setItem(SURVEYS_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as SurveyResponse[];
    } catch {
      // fall through to memory
    }
  }
  if (memorySurveys === null) {
    memorySurveys = createSampleSurveys();
  }
  return memorySurveys;
}

export function addSurveyResponse(
  draft: Omit<SurveyResponse, 'id' | 'createdAt'>
): SurveyResponse[] {
  const current = getSurveyResponses();
  const entry: SurveyResponse = {
    ...draft,
    id: `SRV-${String(current.length + 101).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...current];
  memorySurveys = updated;
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.setItem(SURVEYS_KEY, JSON.stringify(updated));
    } catch {
      // ignore quota issue
    }
  }
  return updated;
}
