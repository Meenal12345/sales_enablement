import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lead, LeadStatus } from "@shared/schema";
import { useStore } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Filter, Phone, MapPin, Mail, MoreVertical } from "lucide-react";

export function LeadDashboardPage() {
  // Fetch leads data
  const { data: leads = [], isLoading } = useQuery<Lead[]>({ 
    queryKey: ['/api/leads'],
  });
  
  // Get selected lead ID from store
  const setSelectedLeadId = useStore((state) => state.setSelectedLeadId);
  
  // Local state for filtering and sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  
  // Filter and sort leads
  const filteredLeads = leads
    .filter((lead: Lead) => {
      // Status filter
      if (statusFilter && lead.status !== statusFilter) {
        return false;
      }
      
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          lead.name.toLowerCase().includes(query) ||
          lead.address.toLowerCase().includes(query) ||
          (lead.contactName && lead.contactName.toLowerCase().includes(query))
        );
      }
      
      return true;
    })
    .sort((a: Lead, b: Lead) => {
      // Sort logic
      let comparison = 0;
      
      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "lastVisited":
          const dateA = a.lastVisited ? new Date(a.lastVisited).getTime() : 0;
          const dateB = b.lastVisited ? new Date(b.lastVisited).getTime() : 0;
          comparison = dateA - dateB;
          break;
      }
      
      return sortDirection === "asc" ? comparison : -comparison;
    });
  
  // Toggle sort
  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };
  
  // View lead details
  const viewLeadDetails = (leadId: number) => {
    setSelectedLeadId(leadId);
  };
  
  // Format date
  const formatDate = (dateString: string | null | Date) => {
    if (!dateString) return "Never";
    if (dateString instanceof Date) {
      return dateString.toLocaleDateString();
    }
    return new Date(dateString).toLocaleDateString();
  };
  
  // Stats counts
  const stats = {
    total: leads.length,
    green: leads.filter((lead: Lead) => lead.status === LeadStatus.GREEN).length,
    yellow: leads.filter((lead: Lead) => lead.status === LeadStatus.YELLOW).length,
    red: leads.filter((lead: Lead) => lead.status === LeadStatus.RED).length,
    gray: leads.filter((lead: Lead) => lead.status === LeadStatus.GRAY).length,
  };
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Ground Force Lead Dashboard</h1>
        <p className="text-slate-600">Manage and track your warehouse sales leads</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Leads</CardDescription>
            <CardTitle className="text-2xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardDescription>Green</CardDescription>
            <CardTitle className="text-2xl text-green-600">{stats.green}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardDescription>Yellow</CardDescription>
            <CardTitle className="text-2xl text-yellow-600">{stats.yellow}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardDescription>Red</CardDescription>
            <CardTitle className="text-2xl text-red-600">{stats.red}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="border-l-4 border-l-gray-400">
          <CardHeader className="pb-2">
            <CardDescription>Gray</CardDescription>
            <CardTitle className="text-2xl text-gray-600">{stats.gray}</CardTitle>
          </CardHeader>
        </Card>
      </div>
      
      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-64">
              <Input
                type="text"
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center">
                    <Filter className="h-4 w-4 mr-2" />
                    Status Filter
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => setStatusFilter(null)}>
                      All Statuses
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter(LeadStatus.GREEN)}>
                      Green
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter(LeadStatus.YELLOW)}>
                      Yellow
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter(LeadStatus.RED)}>
                      Red
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter(LeadStatus.GRAY)}>
                      Gray
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button variant="secondary">
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Leads Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => toggleSort("name")}
                  >
                    Company Name
                    {sortField === "name" && (
                      <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
                    )}
                  </TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => toggleSort("status")}
                  >
                    Status
                    {sortField === "status" && (
                      <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
                    )}
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer"
                    onClick={() => toggleSort("lastVisited")}
                  >
                    Last Visited
                    {sortField === "lastVisited" && (
                      <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
                    )}
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No leads found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeads.map((lead: Lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">{lead.name}</TableCell>
                      <TableCell>
                        {lead.contactName ? (
                          <div>
                            <div>{lead.contactName}</div>
                            {lead.contactPhone && (
                              <div className="text-sm text-gray-500 flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {lead.contactPhone}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-500">No contact</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={lead.status} />
                      </TableCell>
                      <TableCell>
                        {formatDate(lead.lastVisited)}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => viewLeadDetails(lead.id)}>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>Edit Lead</DropdownMenuItem>
                            <DropdownMenuItem>
                              <MapPin className="h-4 w-4 mr-2" />
                              View on Map
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              Delete Lead
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default LeadDashboardPage;
