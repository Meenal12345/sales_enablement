import { CheckCircle } from "lucide-react";

export function PolicyInformation() {
  const policies = [
    "Liability Insurance Coverage",
    "Background Verification Included",
    "Net-30 Payment Terms Available"
  ];
  
  return (
    <div className="mb-6">
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Policy Information</h4>
      <div className="bg-slate-50 rounded-lg p-3 text-sm">
        {policies.map((policy, index) => (
          <div key={index} className="flex items-center mb-2 last:mb-0">
            <CheckCircle className="text-green-500 mr-2 h-4 w-4" />
            <span>{policy}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PolicyInformation;
