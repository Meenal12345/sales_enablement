import { Search, Plus, Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";

interface HeaderProps {
  onAddLead: () => void;
  onSearch: (query: string) => void;
}

export function Header({ onAddLead, onSearch }: HeaderProps) {
  const toggleMobileSidebar = useStore((state) => state.toggleMobileSidebar);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
  };
  
  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden text-slate-500 mr-3"
          onClick={toggleMobileSidebar}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <Input
            type="text"
            placeholder="Search Ground Force warehouses..."
            className="pl-10 pr-4 w-64"
            onChange={handleSearchChange}
          />
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <Button onClick={onAddLead} className="bg-primary text-white">
          <Plus className="h-4 w-4 mr-2" />
          <span>Add Lead</span>
        </Button>
        <div className="relative">
          <Button variant="ghost" size="icon" className="text-slate-500 rounded-full">
            <Bell className="h-5 w-5" />
          </Button>
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </div>
      </div>
    </header>
  );
}

export default Header;
