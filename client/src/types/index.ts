// Extended types not already covered in schema.ts

export interface StatusCount {
  green: number;
  yellow: number;
  red: number;
  gray: number;
  total: number;
}

export interface MapLocation {
  lat: number;
  lng: number;
}

export interface DistanceOption {
  value: number;
  label: string;
}

export interface FilterState {
  statuses: string[];
  distance: number;
  territory: number | null;
}

export interface WorkerAvailabilityProps {
  workerRoles: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
}

export interface AudioRecorderState {
  recording: boolean;
  audioURL: string | null;
  duration: number;
}

export interface CustomMarkerIconOptions {
  status: 'green' | 'yellow' | 'red' | 'gray';
  selected?: boolean;
}
