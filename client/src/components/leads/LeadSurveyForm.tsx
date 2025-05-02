import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Form schema
const surveySchema = z.object({
  managerMet: z.boolean(),
  laborNeeded: z.boolean(),
  visitDate: z.string().min(1, "Visit date is required"),
  notes: z.string().optional(),
});

type SurveyFormValues = z.infer<typeof surveySchema>;

interface LeadSurveyFormProps {
  onSubmit: (data: SurveyFormValues) => void;
  isPending: boolean;
}

export function LeadSurveyForm({ onSubmit, isPending }: LeadSurveyFormProps) {
  // Get current date-time in ISO format for the default value
  const now = new Date();
  const localISOTime = new Date(now.getTime() - (now.getTimezoneOffset() * 60000))
    .toISOString()
    .slice(0, 16); // Format as YYYY-MM-DDTHH:MM
  
  // Initialize form
  const form = useForm<SurveyFormValues>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      managerMet: false,
      laborNeeded: false,
      visitDate: localISOTime,
      notes: "",
    },
  });
  
  // Form submission handler
  const handleSubmit = (values: SurveyFormValues) => {
    onSubmit(values);
  };
  
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Visit Survey</h4>
      <Form {...form}>
        <form 
          onSubmit={form.handleSubmit(handleSubmit)} 
          className="bg-slate-50 rounded-lg p-3 text-sm"
        >
          <FormField
            control={form.control}
            name="managerMet"
            render={({ field }) => (
              <FormItem className="mb-3">
                <FormLabel className="font-medium text-slate-700">Was the recruiting manager met?</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={(value) => field.onChange(value === "true")}
                    defaultValue={field.value ? "true" : "false"}
                    className="flex space-x-3"
                  >
                    <div className="flex items-center space-x-1">
                      <RadioGroupItem value="true" id="manager-yes" />
                      <label htmlFor="manager-yes">Yes</label>
                    </div>
                    <div className="flex items-center space-x-1">
                      <RadioGroupItem value="false" id="manager-no" />
                      <label htmlFor="manager-no">No</label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="laborNeeded"
            render={({ field }) => (
              <FormItem className="mb-3">
                <FormLabel className="font-medium text-slate-700">Labor needed?</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={(value) => field.onChange(value === "true")}
                    defaultValue={field.value ? "true" : "false"}
                    className="flex space-x-3"
                  >
                    <div className="flex items-center space-x-1">
                      <RadioGroupItem value="true" id="labor-yes" />
                      <label htmlFor="labor-yes">Yes</label>
                    </div>
                    <div className="flex items-center space-x-1">
                      <RadioGroupItem value="false" id="labor-no" />
                      <label htmlFor="labor-no">No</label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="visitDate"
            render={({ field }) => (
              <FormItem className="mb-3">
                <FormLabel className="font-medium text-slate-700">Visit date & time</FormLabel>
                <FormControl>
                  <Input 
                    type="datetime-local" 
                    {...field}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="mb-3">
                <FormLabel className="font-medium text-slate-700">Additional notes</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    rows={3}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          <Button 
            type="submit" 
            className="w-full py-2 bg-primary text-white font-medium rounded-md"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Saving...
              </>
            ) : (
              "Save Survey"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}

export default LeadSurveyForm;
