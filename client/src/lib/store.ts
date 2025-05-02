import { create } from 'zustand';
import { DealOutcome, Industry, LeadStatus, type User, type Lead, type Territory, type WorkerRole, type Visit } from '@shared/schema';

type Store = {
  // Current user
  currentUser: User | null;
  setCurrentUser: (user: User) => void;

  // Map/Location state
  mapCenter: [number, number];
  mapZoom: number;
  userLocation: [number, number] | null;
  selectedLeadId: number | null;
  selectedTerritory: number | null;
  filterDistance: number;
  filterStatuses: string[];
  isPanelOpen: boolean;
  
  // Actions
  setMapCenter: (center: [number, number]) => void;
  setMapZoom: (zoom: number) => void;
  setUserLocation: (location: [number, number] | null) => void;
  setSelectedLeadId: (id: number | null) => void;
  setSelectedTerritory: (id: number | null) => void;
  setFilterDistance: (distance: number) => void;
  toggleFilterStatus: (status: string) => void;
  resetFilterStatuses: () => void;
  togglePanel: (isOpen?: boolean) => void;

  // Lead stats
  getLeadStats: (leads: Lead[]) => { green: number; yellow: number; red: number; gray: number; };

  // Mobile state
  isMobileSidebarOpen: boolean;
  toggleMobileSidebar: () => void;
};

// Default map location (Portland, OR)
const DEFAULT_CENTER: [number, number] = [45.5231, -122.6765];
const DEFAULT_ZOOM = 12;

// Initial filter includes all statuses
const ALL_STATUSES = [
  LeadStatus.GREEN,
  LeadStatus.YELLOW,
  LeadStatus.RED,
  LeadStatus.GRAY
];

export const useStore = create<Store>((set, get) => ({
  // Current user
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  
  // Map/Location state
  mapCenter: DEFAULT_CENTER,
  mapZoom: DEFAULT_ZOOM,
  userLocation: null,
  selectedLeadId: null,
  selectedTerritory: null,
  filterDistance: 10,
  filterStatuses: [...ALL_STATUSES],
  isPanelOpen: false,
  
  // Actions
  setMapCenter: (center) => set({ mapCenter: center }),
  setMapZoom: (zoom) => set({ mapZoom: zoom }),
  setUserLocation: (location) => set({ userLocation: location }),
  setSelectedLeadId: (id) => set({ selectedLeadId: id, isPanelOpen: id !== null }),
  setSelectedTerritory: (id) => set({ selectedTerritory: id }),
  setFilterDistance: (distance) => set({ filterDistance: distance }),
  toggleFilterStatus: (status) => set((state) => {
    const currentStatuses = [...state.filterStatuses];
    const statusIndex = currentStatuses.indexOf(status);
    
    if (statusIndex >= 0) {
      currentStatuses.splice(statusIndex, 1);
    } else {
      currentStatuses.push(status);
    }
    
    return { filterStatuses: currentStatuses };
  }),
  resetFilterStatuses: () => set({ filterStatuses: [...ALL_STATUSES] }),
  togglePanel: (isOpen) => set((state) => ({ 
    isPanelOpen: isOpen !== undefined ? isOpen : !state.isPanelOpen 
  })),
  
  // Lead stats
  getLeadStats: (leads) => {
    return {
      green: leads.filter(lead => lead.status === LeadStatus.GREEN).length,
      yellow: leads.filter(lead => lead.status === LeadStatus.YELLOW).length,
      red: leads.filter(lead => lead.status === LeadStatus.RED).length,
      gray: leads.filter(lead => lead.status === LeadStatus.GRAY).length,
    };
  },
  
  // Mobile state
  isMobileSidebarOpen: false,
  toggleMobileSidebar: () => set((state) => ({ 
    isMobileSidebarOpen: !state.isMobileSidebarOpen 
  })),
}));
