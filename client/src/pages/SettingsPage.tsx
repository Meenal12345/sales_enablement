import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UserCircle2, MapPin, Bell, LogOut, Lock, User } from "lucide-react";

// Form schema for user profile
const profileFormSchema = z.object({
  fullName: z.string().min(2, { message: "Name must be at least 2 characters." }),
  username: z.string().min(3, { message: "Username must be at least 3 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  role: z.string(),
  bio: z.string().optional(),
});

// Form schema for notification settings
const notificationFormSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  leadAssignments: z.boolean(),
  territoryUpdates: z.boolean(),
  weeklyReports: z.boolean(),
});

// Form schema for map settings
const mapFormSchema = z.object({
  defaultZoom: z.string(),
  defaultLocation: z.string(),
  clusterMarkers: z.boolean(),
  showLeadCount: z.boolean(),
  autoRefresh: z.boolean(),
});

// Form schema for security settings
const securityFormSchema = z.object({
  currentPassword: z.string().min(1, { message: "Current password is required." }),
  newPassword: z.string()
    .min(8, { message: "Password must be at least 8 characters." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." }),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;
type NotificationFormValues = z.infer<typeof notificationFormSchema>;
type MapFormValues = z.infer<typeof mapFormSchema>;
type SecurityFormValues = z.infer<typeof securityFormSchema>;

export function SettingsPage() {
  const { toast } = useToast();
  const currentUser = useStore((state) => state.currentUser);
  
  // User profile form
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: currentUser?.fullName || "",
      username: currentUser?.username || "",
      email: "alex.morgan@example.com", // This would come from the user object in a real app
      role: currentUser?.role || "",
      bio: "",
    },
  });
  
  // Notification settings form
  const notificationForm = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      emailNotifications: true,
      pushNotifications: true,
      leadAssignments: true,
      territoryUpdates: true,
      weeklyReports: false,
    },
  });
  
  // Map settings form
  const mapForm = useForm<MapFormValues>({
    resolver: zodResolver(mapFormSchema),
    defaultValues: {
      defaultZoom: "12",
      defaultLocation: "current",
      clusterMarkers: true,
      showLeadCount: true,
      autoRefresh: false,
    },
  });
  
  // Security settings form
  const securityForm = useForm<SecurityFormValues>({
    resolver: zodResolver(securityFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  
  // Form submission handlers
  const onProfileSubmit = (data: ProfileFormValues) => {
    toast({
      title: "Profile Updated",
      description: "Your profile information has been updated.",
    });
  };
  
  const onNotificationSubmit = (data: NotificationFormValues) => {
    toast({
      title: "Notification Settings Saved",
      description: "Your notification preferences have been updated.",
    });
  };
  
  const onMapSubmit = (data: MapFormValues) => {
    toast({
      title: "Map Settings Saved",
      description: "Your map preferences have been updated.",
    });
  };
  
  const onSecuritySubmit = (data: SecurityFormValues) => {
    toast({
      title: "Password Changed",
      description: "Your password has been changed successfully.",
    });
    securityForm.reset({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Ground Force Settings</h1>
        <p className="text-slate-600">Manage your account preferences and application settings</p>
      </div>
      
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="map">Map Settings</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        
        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>
                Manage your profile information and account details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="h-20 w-20 rounded-full bg-slate-200 flex items-center justify-center">
                  {currentUser?.avatar ? (
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.fullName} 
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircle2 className="h-12 w-12 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-medium">{currentUser?.fullName || "Your Name"}</h3>
                  <div className="flex space-x-2 mt-1">
                    <Badge variant="outline" className="text-slate-500">
                      {currentUser?.role || "Sales Representative"}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <Button size="sm" variant="outline">Change Photo</Button>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={profileForm.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={profileForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={profileForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={profileForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Sales Representative">Sales Representative</SelectItem>
                              <SelectItem value="Territory Manager">Territory Manager</SelectItem>
                              <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                              <SelectItem value="Admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <Button type="submit">Save Changes</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>
                Manage how you receive notifications and updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...notificationForm}>
                <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)} className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-medium">Delivery Methods</h3>
                        <p className="text-sm text-slate-500">Choose how you want to receive notifications</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <FormField
                        control={notificationForm.control}
                        name="emailNotifications"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Email Notifications</FormLabel>
                              <FormDescription>
                                Receive updates via email
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="pushNotifications"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Push Notifications</FormLabel>
                              <FormDescription>
                                Receive mobile or browser notifications
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-medium">Notification Types</h3>
                        <p className="text-sm text-slate-500">Select which events you want to be notified about</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <FormField
                        control={notificationForm.control}
                        name="leadAssignments"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Lead Assignments</FormLabel>
                              <FormDescription>
                                When new leads are assigned to you
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="territoryUpdates"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Territory Updates</FormLabel>
                              <FormDescription>
                                When your territories are modified
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="weeklyReports"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Weekly Reports</FormLabel>
                              <FormDescription>
                                Weekly performance summaries
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  <Button type="submit">Save Notification Settings</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Map Settings Tab */}
        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle>Map Preferences</CardTitle>
              <CardDescription>
                Customize your map view and location settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...mapForm}>
                <form onSubmit={mapForm.handleSubmit(onMapSubmit)} className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-medium">Default Settings</h3>
                        <p className="text-sm text-slate-500">Configure how the map loads initially</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={mapForm.control}
                        name="defaultZoom"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Zoom Level</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select zoom level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="10">City Level (10)</SelectItem>
                                <SelectItem value="12">Neighborhood Level (12)</SelectItem>
                                <SelectItem value="14">Street Level (14)</SelectItem>
                                <SelectItem value="16">Building Level (16)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Higher numbers show more detail
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mapForm.control}
                        name="defaultLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Location</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select default location" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="current">Current Location</SelectItem>
                                <SelectItem value="office">Office Location</SelectItem>
                                <SelectItem value="territory">Territory Center</SelectItem>
                                <SelectItem value="lastVisited">Last Visited Lead</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Where the map should center when opened
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-medium">Map Display Options</h3>
                        <p className="text-sm text-slate-500">Configure visual elements on the map</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <FormField
                        control={mapForm.control}
                        name="clusterMarkers"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Cluster Markers</FormLabel>
                              <FormDescription>
                                Group nearby markers when zoomed out
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mapForm.control}
                        name="showLeadCount"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Show Lead Count</FormLabel>
                              <FormDescription>
                                Display the number of leads on the map
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mapForm.control}
                        name="autoRefresh"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <FormLabel>Auto-Refresh Map</FormLabel>
                              <FormDescription>
                                Automatically refresh map data every 5 minutes
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  <Button type="submit">Save Map Settings</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Security Tab */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage your password and security preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium">Password</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Change your password to keep your account secure
                  </p>
                  
                  <Form {...securityForm}>
                    <form onSubmit={securityForm.handleSubmit(onSecuritySubmit)} className="space-y-4 mt-4">
                      <FormField
                        control={securityForm.control}
                        name="currentPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Password</FormLabel>
                            <FormControl>
                              <Input {...field} type="password" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={securityForm.control}
                        name="newPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                              <Input {...field} type="password" />
                            </FormControl>
                            <FormDescription>
                              Password must be at least 8 characters and include uppercase, lowercase, and numbers
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={securityForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                              <Input {...field} type="password" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button type="submit">Change Password</Button>
                    </form>
                  </Form>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-sm font-medium">Login Sessions</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage your active login sessions
                  </p>
                  
                  <div className="mt-4 space-y-3">
                    <div className="bg-slate-50 p-3 rounded-md">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <div className="bg-green-100 text-green-700 p-2 rounded-full">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Current Session</p>
                            <p className="text-xs text-slate-500">Portland, OR • Chrome on macOS</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Active Now
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="mt-4">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out All Devices
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default SettingsPage;
