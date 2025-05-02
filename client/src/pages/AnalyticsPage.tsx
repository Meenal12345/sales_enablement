import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LeadStatus, DealOutcome } from "@shared/schema";

export function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("all");
  
  // Fetch leads data
  const { data: leads = [], isLoading: isLeadsLoading } = useQuery({ 
    queryKey: ['/api/leads'],
  });
  
  // Fetch territories data
  const { data: territories = [], isLoading: isTerritoriesLoading } = useQuery({ 
    queryKey: ['/api/territories'],
  });
  
  // Fetch visits data (simulated for now)
  const { data: visits = [], isLoading: isVisitsLoading } = useQuery({ 
    queryKey: ['/api/visits'],
  });
  
  // Status distribution data for pie chart
  const statusData = [
    { name: 'Green', value: leads.filter((lead: any) => lead.status === LeadStatus.GREEN).length, color: '#10b981' },
    { name: 'Yellow', value: leads.filter((lead: any) => lead.status === LeadStatus.YELLOW).length, color: '#f59e0b' },
    { name: 'Red', value: leads.filter((lead: any) => lead.status === LeadStatus.RED).length, color: '#ef4444' },
    { name: 'Gray', value: leads.filter((lead: any) => lead.status === LeadStatus.GRAY).length, color: '#94a3b8' }
  ];
  
  // Deal outcome data
  const outcomeData = [
    { name: 'Yes', value: leads.filter((lead: any) => lead.dealOutcome === DealOutcome.YES).length, color: '#10b981' },
    { name: 'Maybe', value: leads.filter((lead: any) => lead.dealOutcome === DealOutcome.MAYBE).length, color: '#f59e0b' },
    { name: 'No', value: leads.filter((lead: any) => lead.dealOutcome === DealOutcome.NO).length, color: '#ef4444' },
    { name: 'Unknown', value: leads.filter((lead: any) => !lead.dealOutcome || lead.dealOutcome === DealOutcome.UNKNOWN).length, color: '#94a3b8' }
  ];
  
  // Territory distribution data
  const territoryData = territories.map((territory: any) => {
    const territoryLeads = leads.filter((lead: any) => lead.territoryId === territory.id);
    return {
      name: territory.name,
      total: territoryLeads.length,
      green: territoryLeads.filter((lead: any) => lead.status === LeadStatus.GREEN).length,
      yellow: territoryLeads.filter((lead: any) => lead.status === LeadStatus.YELLOW).length,
      red: territoryLeads.filter((lead: any) => lead.status === LeadStatus.RED).length,
      gray: territoryLeads.filter((lead: any) => lead.status === LeadStatus.GRAY).length,
    };
  });
  
  // Mock conversion data (in a real app this would come from the backend)
  const conversionData = [
    { name: 'Jan', rate: 42 },
    { name: 'Feb', rate: 47 },
    { name: 'Mar', rate: 53 },
    { name: 'Apr', rate: 49 },
    { name: 'May', rate: 58 },
    { name: 'Jun', rate: 62 },
    { name: 'Jul', rate: 60 },
    { name: 'Aug', rate: 65 },
    { name: 'Sep', rate: 68 },
    { name: 'Oct', rate: 71 },
    { name: 'Nov', rate: 75 },
    { name: 'Dec', rate: 78 },
  ];

  const isLoading = isLeadsLoading || isTerritoriesLoading || isVisitsLoading;
  
  // If loading, show a loading spinner
  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Ground Force Analytics</h1>
        <p className="text-slate-600">Track warehouse performance and lead conversion metrics</p>
      </div>
      
      {/* Time Range Selector */}
      <div className="mb-6 flex justify-end">
        <Select
          value={timeRange}
          onValueChange={setTimeRange}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Time Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="year">Last Year</SelectItem>
            <SelectItem value="quarter">Last Quarter</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="week">Last Week</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="territories">Territories</TabsTrigger>
          <TabsTrigger value="conversion">Conversion</TabsTrigger>
          <TabsTrigger value="deals">Deal Outcomes</TabsTrigger>
        </TabsList>
        
        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Lead Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Status Distribution</CardTitle>
                <CardDescription>Current status of all leads</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} Leads`, 'Count']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            {/* Deal Outcomes */}
            <Card>
              <CardHeader>
                <CardTitle>Deal Outcomes</CardTitle>
                <CardDescription>Results of sales interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={outcomeData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {outcomeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} Deals`, 'Count']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Leads</CardDescription>
                <CardTitle className="text-3xl">{leads.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Yes Outcomes</CardDescription>
                <CardTitle className="text-3xl text-green-600">
                  {leads.filter((lead: any) => lead.dealOutcome === DealOutcome.YES).length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Conversion Rate</CardDescription>
                <CardTitle className="text-3xl text-blue-600">
                  {leads.length > 0 
                    ? `${Math.round((leads.filter((lead: any) => lead.dealOutcome === DealOutcome.YES).length / leads.length) * 100)}%`
                    : '0%'
                  }
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Territories</CardDescription>
                <CardTitle className="text-3xl">{territories.length}</CardTitle>
              </CardHeader>
            </Card>
          </div>
        </TabsContent>
        
        {/* Territories Tab */}
        <TabsContent value="territories">
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Territory Performance</CardTitle>
              <CardDescription>Lead distribution across territories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={territoryData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="green" stackId="a" name="Green" fill="#10b981" />
                    <Bar dataKey="yellow" stackId="a" name="Yellow" fill="#f59e0b" />
                    <Bar dataKey="red" stackId="a" name="Red" fill="#ef4444" />
                    <Bar dataKey="gray" stackId="a" name="Gray" fill="#94a3b8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Conversion Tab */}
        <TabsContent value="conversion">
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Conversion Trends</CardTitle>
              <CardDescription>Monthly conversion rates over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={conversionData}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Conversion Rate']} />
                    <Legend />
                    <Bar dataKey="rate" name="Conversion Rate" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Deal Outcomes Tab */}
        <TabsContent value="deals">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Deal Outcomes</CardTitle>
                <CardDescription>Results of sales interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={outcomeData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {outcomeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} Deals`, 'Count']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Outcome Distribution</CardTitle>
                <CardDescription>Lead count by outcome type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={outcomeData}
                      margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" name="Count" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AnalyticsPage;
