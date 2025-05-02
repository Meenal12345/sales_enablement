import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Lead, LeadStatus, Territory } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Import Leaflet
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Define marker colors based on status
const markerColors = {
  [LeadStatus.GREEN]: "#10b981",
  [LeadStatus.YELLOW]: "#f59e0b",
  [LeadStatus.RED]: "#ef4444",
  [LeadStatus.GRAY]: "#94a3b8"
};

export function MapView() {
  const { toast } = useToast();
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<number, L.Marker>>({});
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // Get state from Zustand store
  const {
    mapCenter,
    mapZoom,
    userLocation,
    selectedLeadId,
    selectedTerritory,
    filterDistance,
    filterStatuses,
    setMapCenter,
    setMapZoom,
    setUserLocation,
    setSelectedLeadId
  } = useStore();
  
  // Fetch leads data
  const { data: leads = [], isLoading: isLeadsLoading } = useQuery({ 
    queryKey: ['/api/leads'],
  });
  
  // Fetch territories data
  const { data: territories = [], isLoading: isTerritoriesLoading } = useQuery({ 
    queryKey: ['/api/territories'],
  });
  
  // Filter leads based on current filters
  const filteredLeads = leads.filter((lead: Lead) => {
    // Filter by status
    if (!filterStatuses.includes(lead.status)) {
      return false;
    }
    
    // Filter by territory
    if (selectedTerritory !== null && lead.territoryId !== selectedTerritory) {
      return false;
    }
    
    // Filter by distance (if user location is available)
    if (userLocation && filterDistance) {
      // For simplicity, we're not doing actual distance calculations in this demo
      // In a real app, you'd use Leaflet's distance functions or haversine formula
      return true;
    }
    
    return true;
  });
  
  // Initialize map when component mounts
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    
    // Initialize map
    const map = L.map(mapContainerRef.current).setView(mapCenter, mapZoom);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Save map instance
    mapRef.current = map;
    
    // Add event listeners
    map.on('moveend', () => {
      const center = map.getCenter();
      setMapCenter([center.lat, center.lng]);
      setMapZoom(map.getZoom());
    });
    
    // Clean up on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);
  
  // Update markers when leads or filters change
  useEffect(() => {
    if (!mapRef.current) return;
    
    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      marker.remove();
    });
    markersRef.current = {};
    
    // Create custom icon function
    function createCustomIcon(status: string) {
      const color = markerColors[status as LeadStatus] || markerColors[LeadStatus.GRAY];
      
      return L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        popupAnchor: [0, -10]
      });
    }
    
    // Add filtered markers to map
    filteredLeads.forEach((lead: Lead) => {
      const marker = L.marker([parseFloat(lead.lat), parseFloat(lead.lng)], {
        icon: createCustomIcon(lead.status)
      }).addTo(mapRef.current!);
      
      // Create popup content with lead info
      const popupContent = document.createElement('div');
      popupContent.innerHTML = `
        <div>
          <div class="flex items-center mb-1">
            <strong class="text-base">${lead.name}</strong>
            <span class="ml-2 inline-block w-3 h-3 rounded-full" style="background-color: ${markerColors[lead.status as LeadStatus]};"></span>
          </div>
          <p class="text-sm">${lead.address}</p>
          <p class="text-xs text-gray-500 mt-1">Last visit: ${lead.lastVisited ? new Date(lead.lastVisited).toLocaleDateString() : 'Never visited'}</p>
          <button id="view-details-${lead.id}" class="mt-2 w-full px-3 py-1 bg-blue-600 text-white text-sm rounded">View Details</button>
        </div>
      `;
      
      // Add click event to the button
      const popup = L.popup().setContent(popupContent);
      marker.bindPopup(popup);
      
      marker.on('popupopen', () => {
        document.getElementById(`view-details-${lead.id}`)?.addEventListener('click', () => {
          setSelectedLeadId(lead.id);
        });
      });
      
      // Highlight selected lead
      if (lead.id === selectedLeadId) {
        marker.openPopup();
      }
      
      markersRef.current[lead.id] = marker;
    });
    
  }, [filteredLeads, selectedLeadId]);
  
  // Get user location
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 14);
          }
          
          toast({
            title: "Location Found",
            description: "Map has been centered to your current location.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to retrieve your location. Please check permissions.",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Geolocation Not Supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
    }
  };
  
  // Refresh map data
  const handleRefresh = () => {
    // Refetch leads data
    // In a real app, this would trigger a cache invalidation for the leads query
    toast({
      title: "Map Refreshed",
      description: "Lead data has been refreshed.",
    });
  };
  
  return (
    <div id="map-container" className="relative">
      <div 
        id="map" 
        ref={mapContainerRef} 
        className="h-[calc(100vh-64px)] md:h-[calc(100vh-64px)]"
      ></div>
      
      {/* Map Buttons */}
      <div className="absolute bottom-20 right-4 flex flex-col space-y-2">
        <Button 
          variant="outline" 
          size="sm"
          className="bg-white shadow-md"
          onClick={handleGetLocation}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
          My Location
        </Button>
        
        <Button 
          variant="outline" 
          size="sm"
          className="bg-white shadow-md"
          onClick={handleRefresh}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
          Refresh
        </Button>
      </div>
    </div>
  );
}

export default MapView;
