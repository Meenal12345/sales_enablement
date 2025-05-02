import { WorkerRole } from "@shared/schema";

interface WorkerAvailabilityProps {
  industry: string | null;
  workerRoles: WorkerRole[];
  isLoading: boolean;
}

export function WorkerAvailability({ industry, workerRoles, isLoading }: WorkerAvailabilityProps) {
  // If no industry is selected yet
  if (!industry) {
    return (
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Worker Availability</h4>
        <p className="text-sm text-slate-500 p-3 bg-slate-50 rounded-lg">
          Please select an industry to see available workers
        </p>
      </div>
    );
  }
  
  // Loading state
  if (isLoading) {
    return (
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Worker Availability</h4>
        <div className="bg-slate-50 rounded-lg p-4 flex justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }
  
  // Determine color based on availability
  const getAvailabilityColor = (available: number): string => {
    if (available >= 50) return "text-green-600";
    if (available >= 30) return "text-amber-600";
    return "text-red-600";
  };
  
  // Determine progress bar width and color
  const getProgressBarStyle = (available: number) => {
    const width = `${Math.min(available, 100)}%`;
    let bgColor = "bg-green-500";
    
    if (available < 30) bgColor = "bg-red-500";
    else if (available < 50) bgColor = "bg-amber-500";
    
    return { width, bgColor };
  };
  
  return (
    <div className="mb-6">
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Worker Availability</h4>
      
      {workerRoles.length === 0 ? (
        <p className="text-sm text-slate-500 p-3 bg-slate-50 rounded-lg">
          No worker roles available for this industry
        </p>
      ) : (
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            {workerRoles.map((role) => {
              const { width, bgColor } = getProgressBarStyle(role.available);
              const textColor = getAvailabilityColor(role.available);
              
              return (
                <div key={role.id} className="bg-white p-2 rounded border border-gray-200">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{role.role}</span>
                    <span className={`${textColor} font-semibold`}>{role.available}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className={`${bgColor} h-1.5 rounded-full`} 
                      style={{ width }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkerAvailability;
