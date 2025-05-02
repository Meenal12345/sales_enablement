import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Territory } from "@shared/schema";
import { MapPin, Users } from "lucide-react";

export function TerritoriesPage() {
  // Get territories
  const { data: territories = [], isLoading } = useQuery<Territory[]>({ 
    queryKey: ['/api/territories'],
  });
  
  // Get users
  const { data: users = [] } = useQuery<User[]>({ 
    queryKey: ['/api/me'],
  });
  
  // Get leads to count by territory
  const { data: leads = [] } = useQuery<Lead[]>({ 
    queryKey: ['/api/leads'],
  });
  
  // Count leads by territory
  const leadCountByTerritory = territories.reduce((acc: Record<number, number>, territory: Territory) => {
    acc[territory.id] = leads.filter((lead: any) => lead.territoryId === territory.id).length;
    return acc;
  }, {});
  
  // Get assigned user name
  const getUserName = (userId: number) => {
    if (users.id === userId) return users.fullName;
    return "Unknown";
  };
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Ground Force Territory Management</h1>
        <p className="text-slate-600">Manage warehouse sales territories and assignments</p>
      </div>
      
      {/* Territory Map Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Territory Map</CardTitle>
          <CardDescription>Visual overview of all territories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-100 rounded-md h-80 flex items-center justify-center">
            <div className="text-slate-500 flex flex-col items-center">
              <MapPin className="h-12 w-12 mb-2" />
              <p>Territory map visualization would appear here</p>
              <p className="text-sm mt-1">Using zip code clustering</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Territories Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Territories</CardTitle>
            <CardDescription>List of all territories and their details</CardDescription>
          </div>
          <Button>
            Create Territory
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Territory Name</TableHead>
                  <TableHead>Zip Codes</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Leads</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {territories.map((territory: Territory) => (
                  <TableRow key={territory.id}>
                    <TableCell>
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: territory.color }}
                        ></div>
                        <span className="font-medium">{territory.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {territory.zipCodes.slice(0, 3).map((zip, i) => (
                          <span 
                            key={i} 
                            className="bg-slate-100 text-slate-700 px-2 py-0.5 text-xs rounded"
                          >
                            {zip}
                          </span>
                        ))}
                        {territory.zipCodes.length > 3 && (
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 text-xs rounded">
                            +{territory.zipCodes.length - 3} more
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs mr-2">
                          {getUserName(territory.assignedTo).charAt(0)}
                        </div>
                        {getUserName(territory.assignedTo)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1 text-slate-400" />
                        {leadCountByTerritory[territory.id] || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-500">
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {territories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No territories found. Create your first territory to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default TerritoriesPage;
