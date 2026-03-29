import * as React from "react";
import { useState } from "react";
import { Laptop, Fingerprint, Plus, Smartphone, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDevices, useRegisterDevice, getGetDevicesQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-provider";
import { Redirect } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: devices, isLoading: isLoadingDevices } = useGetDevices();
  const registerDeviceMutation = useRegisterDevice();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [deviceName, setDeviceName] = useState("");

  if (!user) return <Redirect href="/" />;

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceName) return;

    try {
      await registerDeviceMutation.mutateAsync({ data: { device_name: deviceName } });
      toast({ title: "Device Added", description: "Your new authenticator is ready." });
      queryClient.invalidateQueries({ queryKey: getGetDevicesQueryKey() });
      setIsAddDeviceOpen(false);
      setDeviceName("");
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not register device", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground">Welcome, {user.full_name.split(' ')[0]}</h1>
          <p className="text-muted-foreground mt-2 text-lg">Manage your secure identities and registered devices.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-transparent">
            <CardHeader>
              <CardTitle className="text-white">Security Status</CardTitle>
              <CardDescription className="text-primary-foreground/80">Account Health</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <Fingerprint className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold">Protected</div>
                  <div className="text-sm text-primary-foreground/80">Passwordless active</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Registered Devices</CardTitle>
                <CardDescription>Authenticators linked to your account</CardDescription>
              </div>
              <Button onClick={() => setIsAddDeviceOpen(true)} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Device
              </Button>
            </CardHeader>
            <CardContent>
              {isLoadingDevices ? (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : devices && devices.length > 0 ? (
                <div className="space-y-4">
                  {devices.map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/30 transition-all hover:bg-muted/50">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-background rounded-lg shadow-sm border">
                          {device.device_name.toLowerCase().includes('phone') || device.device_name.toLowerCase().includes('mobile') ? (
                            <Smartphone className="w-5 h-5 text-primary" />
                          ) : (
                            <Laptop className="w-5 h-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{device.device_name}</p>
                          <div className="flex items-center text-xs text-muted-foreground mt-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            Registered {format(new Date(device.registered_at), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                        Active
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-xl">
                  <Fingerprint className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No devices registered yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isAddDeviceOpen} onOpenChange={setIsAddDeviceOpen}>
        <div className="p-2 space-y-6">
          <div>
            <h3 className="text-2xl font-serif font-bold">Register New Device</h3>
            <p className="text-muted-foreground mt-1">Link a new phone or computer for biometric login.</p>
          </div>
          
          <form onSubmit={handleAddDevice} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Device Name</label>
              <Input 
                required
                placeholder="e.g., iPhone 15 Pro" 
                value={deviceName}
                onChange={e => setDeviceName(e.target.value)}
                icon={<Laptop className="w-5 h-5" />}
                autoFocus
              />
            </div>
            
            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsAddDeviceOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={registerDeviceMutation.isPending}>
                Save Device
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </Layout>
  );
}
