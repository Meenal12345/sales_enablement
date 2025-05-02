import { LeadStatus } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Status colors and labels
const statusConfig = {
  [LeadStatus.GREEN]: {
    label: "Green",
    bgClass: "bg-green-100 text-green-800 border-green-200",
    dotClass: "bg-success",
  },
  [LeadStatus.YELLOW]: {
    label: "Yellow",
    bgClass: "bg-yellow-100 text-yellow-800 border-yellow-200",
    dotClass: "bg-warning",
  },
  [LeadStatus.RED]: {
    label: "Red",
    bgClass: "bg-red-100 text-red-800 border-red-200",
    dotClass: "bg-danger",
  },
  [LeadStatus.GRAY]: {
    label: "Gray",
    bgClass: "bg-gray-100 text-gray-800 border-gray-200",
    dotClass: "bg-neutral",
  },
};

interface StatusBadgeProps {
  status: string;
  isActive?: boolean;
  onClick?: () => void;
}

export function StatusBadge({ status, isActive = true, onClick }: StatusBadgeProps) {
  const config = statusConfig[status as LeadStatus] || statusConfig[LeadStatus.GRAY];
  
  if (onClick) {
    // Interactive badge for filters
    return (
      <button 
        className={cn(
          "px-3 py-1 text-xs rounded-full border flex items-center",
          config.bgClass,
          isActive ? "opacity-100" : "opacity-50"
        )}
        onClick={onClick}
      >
        <span className={`w-2 h-2 ${config.dotClass} rounded-full mr-1`}></span>
        {config.label}
      </button>
    );
  }
  
  // Regular badge for display
  return (
    <Badge 
      className={cn(
        "px-2 py-1 text-xs rounded-full flex items-center",
        config.bgClass
      )}
    >
      <span className={`w-2 h-2 ${config.dotClass} rounded-full mr-1`}></span>
      {config.label}
    </Badge>
  );
}
