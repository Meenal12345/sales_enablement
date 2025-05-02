import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import WorkerAvailability from "./WorkerAvailability";
import PolicyInformation from "./PolicyInformation";
import LeadAudioRecorder from "./LeadAudioRecorder";
import LeadSurveyForm from "./LeadSurveyForm";
import { Industry, DealOutcome } from "@shared/schema";

export function LeadDetailPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get state from Zustand store
  const selectedLeadId = useStore((state) => state.selectedLeadId);
  const isPanelOpen = useStore((state) => state.isPanelOpen);
  const togglePanel = useStore((state) => state.togglePanel);
  
  // Industry selection state
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  
  // Fetch selected lead data
  const { 
    data: lead, 
    isLoading: isLeadLoading 
  } = useQuery({ 
    queryKey: [`/api/leads/${selectedLeadId}`],
    enabled: !!selectedLeadId,
  });
  
  // Fetch worker roles when industry is selected
  const { 
    data: workerRoles = [], 
    isLoading: isWorkerRolesLoading 
  } = useQuery({ 
    queryKey: [`/api/worker-roles/${selectedIndustry}`],
    enabled: !!selectedIndustry,
  });
  
  // Fetch visit history
  const { 
    data: visits = [], 
    isLoading: isVisitsLoading 
  } = useQuery({ 
    queryKey: [`/api/leads/${selectedLeadId}/visits`],
    enabled: !!selectedLeadId,
  });
  
  // Update lead status mutation
  const updateLeadMutation = useMutation({
    mutationFn: async (dealOutcome: string) => {
      if (!selectedLeadId) return null;
      return apiRequest('PATCH', `/api/leads/${selectedLeadId}`, { dealOutcome });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
      queryClient.invalidateQueries({ queryKey: [`/api/leads/${selectedLeadId}`] });
      toast({
        title: "Lead Updated",
        description: "Lead status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update lead status.",
        variant: "destructive",
      });
    }
  });
  
  // Add visit mutation
  const addVisitMutation = useMutation({
    mutationFn: async (visitData: any) => {
      if (!selectedLeadId) return null;
      return apiRequest('POST', '/api/visits', {
        ...visitData,
        leadId: selectedLeadId,
        userId: 1, // For now, hardcode the user ID
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/leads/${selectedLeadId}/visits`] });
      toast({
        title: "Visit Logged",
        description: "Visit information has been saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Failed to save visit information.",
        variant: "destructive",
      });
    }
  });
  
  // Set industry when lead data is loaded
  useEffect(() => {
    if (lead?.industry) {
      setSelectedIndustry(lead.industry);
    }
  }, [lead]);
  
  // Handle industry change
  const handleIndustryChange = async (industry: string) => {
    setSelectedIndustry(industry);
    
    // Update lead with new industry
    if (selectedLeadId) {
      try {
        await apiRequest('PATCH', `/api/leads/${selectedLeadId}`, { industry });
        queryClient.invalidateQueries({ queryKey: [`/api/leads/${selectedLeadId}`] });
      } catch (error) {
        toast({
          title: "Update Failed",
          description: "Failed to update lead industry.",
          variant: "destructive",
        });
      }
    }
  };
  
  // Handle deal outcome selection
  const handleDealOutcome = (outcome: string) => {
    updateLeadMutation.mutate(outcome);
  };
  
  // Handle survey form submission
  const handleSurveySubmit = (data: any) => {
    addVisitMutation.mutate({
      ...data,
      dealOutcome: lead?.dealOutcome || DealOutcome.UNKNOWN,
    });
  };
  
  if (!isPanelOpen) return null;
  
  return (
    <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-lg transform transition-transform duration-300 ease-in-out overflow-y-auto max-w-full">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-slate-50">
        <h2 className="text-lg font-semibold text-slate-800">Lead Details</h2>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-slate-500 hover:text-slate-700"
          onClick={() => togglePanel(false)}
        >
          <XIcon className="h-5 w-5" />
        </Button>
      </div>
      
      <div className="p-4">
        {isLeadLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : lead ? (
          <>
            <div className="mb-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold text-slate-900">{lead.name}</h3>
                <StatusBadge status={lead.status} />
              </div>
              <p className="text-slate-600 text-sm">{lead.address}</p>
            </div>
            
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                <h4 className="text-sm font-semibold text-slate-700">Company Information</h4>
                <span className="text-xs text-slate-500">
                  Last visited: {lead.lastVisited ? new Date(lead.lastVisited).toLocaleDateString() : 'Never'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 mb-2">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Industry</p>
                    <select 
                      className="font-medium text-slate-800 bg-transparent border-none p-0 w-full focus:ring-0"
                      value={selectedIndustry || ''}
                      onChange={(e) => handleIndustryChange(e.target.value)}
                    >
                      <option value="">Select Industry</option>
                      {Object.values(Industry).map((industry) => (
                        <option key={industry} value={industry}>
                          {industry.charAt(0).toUpperCase() + industry.slice(1).replace('_', ' & ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="text-slate-500">Size</p>
                    <p className="font-medium text-slate-800">{lead.companySize || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Contact</p>
                    <p className="font-medium text-slate-800">{lead.contactName || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Phone</p>
                    <p className="font-medium text-slate-800">{lead.contactPhone || 'Unknown'}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Worker Availability */}
            <WorkerAvailability 
              industry={selectedIndustry} 
              workerRoles={workerRoles} 
              isLoading={isWorkerRolesLoading} 
            />
            
            {/* Policy Information */}
            <PolicyInformation />
            
            {/* Deal Status Buttons */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Deal Status</h4>
              <div className="flex space-x-2">
                <Button 
                  className="flex-1 bg-success hover:bg-success/90 text-white"
                  onClick={() => handleDealOutcome(DealOutcome.YES)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Yes
                </Button>
                <Button 
                  className="flex-1 bg-warning hover:bg-warning/90 text-white"
                  onClick={() => handleDealOutcome(DealOutcome.MAYBE)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  Maybe
                </Button>
                <Button 
                  className="flex-1 bg-danger hover:bg-danger/90 text-white"
                  onClick={() => handleDealOutcome(DealOutcome.NO)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  No
                </Button>
              </div>
            </div>
            
            {/* Audio Notes */}
            <LeadAudioRecorder visits={visits} isLoading={isVisitsLoading} />
            
            {/* Visit Survey Form */}
            <LeadSurveyForm onSubmit={handleSurveySubmit} isPending={addVisitMutation.isPending} />
          </>
        ) : (
          <div className="py-8 text-center">
            <p className="text-slate-500">Lead not found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default LeadDetailPanel;
