import * as React from "react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { UserPlus, ArrowLeft, Mail, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useRegisterUser } from "@workspace/api-client-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    student_id: "",
    email: "",
    full_name: "",
  });

  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync({ 
        data: {
          ...formData,
          role: 'student'
        } 
      });
      toast({ title: "Registration Successful", description: "You can now log in with your new ID." });
      setLocation("/");
    } catch (err: any) {
      toast({ title: "Registration Failed", description: err.message || "An error occurred", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Back to Login
        </Link>
        
        <div className="text-center mb-8">
          <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-serif font-bold text-foreground">New Registration</h1>
          <p className="text-muted-foreground mt-2">Enroll your campus identity</p>
        </div>

        <div className="glass-panel p-8 rounded-3xl animate-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Student / Staff ID</label>
              <Input 
                required
                placeholder="e.g., S12345" 
                value={formData.student_id}
                onChange={e => setFormData(p => ({ ...p, student_id: e.target.value }))}
                icon={<User className="w-5 h-5" />}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input 
                required
                placeholder="Jane Doe" 
                value={formData.full_name}
                onChange={e => setFormData(p => ({ ...p, full_name: e.target.value }))}
                icon={<UserPlus className="w-5 h-5" />}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Campus Email</label>
              <Input 
                required
                type="email"
                placeholder="jane.doe@university.edu" 
                value={formData.email}
                onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                icon={<Mail className="w-5 h-5" />}
              />
            </div>

            <Button type="submit" className="w-full" size="lg" isLoading={registerMutation.isPending}>
              Register Identity
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
