import { Link, useRoute } from "wouter";
import { useStore } from "@/lib/store";
import { User } from "@shared/schema";
import { 
  MapPinned, LayoutDashboard, Building2, 
  BarChart3, Settings, Menu
} from "lucide-react";

interface SidebarProps {
  user: User | null;
  isMobile?: boolean;
}

export function Sidebar({ user, isMobile = false }: SidebarProps) {
  const isMobileSidebarOpen = useStore((state) => state.isMobileSidebarOpen);
  const toggleMobileSidebar = useStore((state) => state.toggleMobileSidebar);
  
  const [isMapActive] = useRoute("/");
  const [isDashboardActive] = useRoute("/dashboard");
  const [isTerritoriesActive] = useRoute("/territories");
  const [isAnalyticsActive] = useRoute("/analytics");
  const [isSettingsActive] = useRoute("/settings");
  
  // Hide sidebar on mobile if not open
  if (isMobile && !isMobileSidebarOpen) return null;
  
  return (
    <div className={`
      bg-white shadow-md flex-shrink-0 border-r border-gray-200 transition-all duration-300
      ${isMobile ? 'absolute z-10 top-16 left-0 h-[calc(100vh-64px)] w-64' : 'w-64 hidden md:block'}
    `}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="bg-primary p-2 rounded-md">
            <MapPinned className="text-white h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-slate-800">SalesMapper</span>
        </div>
      </div>

      <div className="py-4">
        <ul>
          <li className="mb-1">
            <Link href="/">
              <a className={`flex items-center px-4 py-3 ${isMapActive ? 'text-primary bg-blue-50 border-r-4 border-primary' : 'text-slate-600 hover:bg-gray-100'}`}>
                <MapPinned className="h-5 w-5 mr-2" />
                <span>Map View</span>
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/dashboard">
              <a className={`flex items-center px-4 py-3 ${isDashboardActive ? 'text-primary bg-blue-50 border-r-4 border-primary' : 'text-slate-600 hover:bg-gray-100'}`}>
                <LayoutDashboard className="h-5 w-5 mr-2" />
                <span>Lead Dashboard</span>
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/territories">
              <a className={`flex items-center px-4 py-3 ${isTerritoriesActive ? 'text-primary bg-blue-50 border-r-4 border-primary' : 'text-slate-600 hover:bg-gray-100'}`}>
                <Building2 className="h-5 w-5 mr-2" />
                <span>Territories</span>
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/analytics">
              <a className={`flex items-center px-4 py-3 ${isAnalyticsActive ? 'text-primary bg-blue-50 border-r-4 border-primary' : 'text-slate-600 hover:bg-gray-100'}`}>
                <BarChart3 className="h-5 w-5 mr-2" />
                <span>Analytics</span>
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/settings">
              <a className={`flex items-center px-4 py-3 ${isSettingsActive ? 'text-primary bg-blue-50 border-r-4 border-primary' : 'text-slate-600 hover:bg-gray-100'}`}>
                <Settings className="h-5 w-5 mr-2" />
                <span>Settings</span>
              </a>
            </Link>
          </li>
        </ul>
      </div>

      {user && (
        <div className="absolute bottom-0 left-0 w-64 p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center space-x-3">
            <div className="rounded-full w-10 h-10 bg-gray-200 flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} className="rounded-full w-10 h-10" alt={user.fullName} />
              ) : (
                <span className="text-gray-500 text-lg font-medium">
                  {user.fullName.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800">{user.fullName}</p>
              <p className="text-xs text-slate-500">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
