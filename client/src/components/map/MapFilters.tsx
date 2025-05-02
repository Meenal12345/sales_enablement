import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { LeadStatus } from "@shared/schema";

export function MapFilters() {
  // Get territories
  const { data: territories = [] } = useQuery({ 
    queryKey: ['/api/territories'],
  });
  
  // Get filter state from store
  const filterDistance = useStore((state) => state.filterDistance);
  const filterStatuses = useStore((state) => state.filterStatuses);
  const selectedTerritory = useStore((state) => state.selectedTerritory);
  
  // Get actions from store
  const setFilterDistance = useStore((state) => state.setFilterDistance);
  const toggleFilterStatus = useStore((state) => state.toggleFilterStatus);
  const setSelectedTerritory = useStore((state) => state.setSelectedTerritory);
  
  // Check if status is active
  const isStatusActive = (status: string) => filterStatuses.includes(status);
  
  // Handle distance change
  const handleDistanceChange = (value: string) => {
    setFilterDistance(parseInt(value));
  };
  
  // Handle territory change
  const handleTerritoryChange = (value: string) => {
    if (value === "all") {
      setSelectedTerritory(null);
    } else {
      setSelectedTerritory(parseInt(value));
    }
  };
  
  return (
    <div className="p-4 bg-white border-b border-gray-200">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-slate-800">Ground Force Map</h2>
        <p className="text-sm text-slate-500">Interactive warehouse location mapping</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-700">Status:</span>
            <div className="flex space-x-1">
              <StatusBadge 
                status={LeadStatus.GREEN} 
                isActive={isStatusActive(LeadStatus.GREEN)}
                onClick={() => toggleFilterStatus(LeadStatus.GREEN)}
              />
              <StatusBadge 
                status={LeadStatus.YELLOW} 
                isActive={isStatusActive(LeadStatus.YELLOW)}
                onClick={() => toggleFilterStatus(LeadStatus.YELLOW)}
              />
              <StatusBadge 
                status={LeadStatus.RED} 
                isActive={isStatusActive(LeadStatus.RED)}
                onClick={() => toggleFilterStatus(LeadStatus.RED)}
              />
              <StatusBadge 
                status={LeadStatus.GRAY} 
                isActive={isStatusActive(LeadStatus.GRAY)}
                onClick={() => toggleFilterStatus(LeadStatus.GRAY)}
              />
            </div>
          </div>
          
          <Separator orientation="vertical" className="h-6" />
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-700">Distance:</span>
            <Select
              value={filterDistance.toString()}
              onValueChange={handleDistanceChange}
            >
              <SelectTrigger className="w-24 h-8 text-sm">
                <SelectValue placeholder="Distance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 miles</SelectItem>
                <SelectItem value="10">10 miles</SelectItem>
                <SelectItem value="25">25 miles</SelectItem>
                <SelectItem value="50">50 miles</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Separator orientation="vertical" className="h-6" />
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-700">Territory:</span>
            <Select
              value={selectedTerritory ? selectedTerritory.toString() : "all"}
              onValueChange={handleTerritoryChange}
            >
              <SelectTrigger className="w-36 h-8 text-sm">
                <SelectValue placeholder="All Territories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Territories</SelectItem>
                {territories.map((territory: any) => (
                  <SelectItem key={territory.id} value={territory.id.toString()}>
                    {territory.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapFilters;
