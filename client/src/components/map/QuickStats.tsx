import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import { Lead, LeadStatus } from "@shared/schema";

export function QuickStats() {
  // Fetch leads
  const { data: leads = [] } = useQuery({ 
    queryKey: ['/api/leads'],
  });
  
  // Get stats calculator from store
  const getLeadStats = useStore((state) => state.getLeadStats);
  
  // Calculate stats
  const stats = getLeadStats(leads);
  
  return (
    <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 flex space-x-4">
      <div className="text-center px-3">
        <p className="text-xs text-slate-500">Green</p>
        <p className="text-xl font-bold text-success">{stats.green}</p>
      </div>
      <div className="text-center px-3 border-l border-gray-200">
        <p className="text-xs text-slate-500">Yellow</p>
        <p className="text-xl font-bold text-warning">{stats.yellow}</p>
      </div>
      <div className="text-center px-3 border-l border-gray-200">
        <p className="text-xs text-slate-500">Red</p>
        <p className="text-xl font-bold text-danger">{stats.red}</p>
      </div>
      <div className="text-center px-3 border-l border-gray-200">
        <p className="text-xs text-slate-500">Gray</p>
        <p className="text-xl font-bold text-neutral">{stats.gray}</p>
      </div>
    </div>
  );
}

export default QuickStats;
