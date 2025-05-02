import { useStore } from "@/lib/store";
import MapView from "@/components/map/MapView";
import MapFilters from "@/components/map/MapFilters";
import QuickStats from "@/components/map/QuickStats";
import LeadDetailPanel from "@/components/leads/LeadDetailPanel";

export function MapPage() {
  return (
    <>
      <MapFilters />
      <div className="relative">
        <MapView />
        <LeadDetailPanel />
        <QuickStats />
      </div>
    </>
  );
}

export default MapPage;
