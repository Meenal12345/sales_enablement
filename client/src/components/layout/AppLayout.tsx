import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMobile } from "@/hooks/use-mobile";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { toast } = useToast();
  const isMobile = useMobile();
  const currentUser = useStore((state) => state.currentUser);
  const [showAddLeadDialog, setShowAddLeadDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Handle add lead button click
  const handleAddLead = () => {
    setShowAddLeadDialog(true);
  };
  
  // Handle search input
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };
  
  return (
    <div className="flex h-screen">
      <Sidebar user={currentUser} isMobile={isMobile} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onAddLead={handleAddLead} onSearch={handleSearch} />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
      
      {/* Add Lead Dialog */}
      <Dialog open={showAddLeadDialog} onOpenChange={setShowAddLeadDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <Tabs defaultValue="manual">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="manual">Manual Entry</TabsTrigger>
              <TabsTrigger value="import">Import Leads</TabsTrigger>
            </TabsList>
            <TabsContent value="manual">
              <div className="py-4">
                <h2 className="text-lg font-semibold mb-4">Add New Lead</h2>
                <p className="text-muted-foreground">
                  Add lead form would go here. This is a placeholder for now.
                </p>
              </div>
            </TabsContent>
            <TabsContent value="import">
              <div className="py-4">
                <h2 className="text-lg font-semibold mb-4">Import Leads</h2>
                <p className="text-muted-foreground">
                  Lead import functionality would go here. This is a placeholder for now.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AppLayout;
