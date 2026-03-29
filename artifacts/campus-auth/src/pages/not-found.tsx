import * as React from "react";
import { Link } from "wouter";
import { ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
      <div className="max-w-md space-y-6">
        <ShieldQuestion className="w-24 h-24 text-primary/20 mx-auto" />
        <h1 className="text-4xl font-serif font-bold text-foreground">Page Not Found</h1>
        <p className="text-lg text-muted-foreground">
          The requested resource could not be found on the campus network.
        </p>
        <Link href="/" className="inline-block mt-4">
          <Button size="lg">Return to Login</Button>
        </Link>
      </div>
    </div>
  );
}
