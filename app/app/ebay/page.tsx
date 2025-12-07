'use client';

import { ShoppingCart, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function EBayAutomationPage() {
  const handleNotify = () => {
    alert('We will notify you when eBay automation is ready!');
    // TODO: Store email in database for notifications
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardContent className="flex flex-col items-center py-16 text-center">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted">
            <ShoppingCart className="h-12 w-12 text-muted-foreground" />
          </div>

          <Badge variant="secondary" className="mb-4">
            Coming soon
          </Badge>

          <h1 className="mb-4 text-3xl font-bold">eBay Automation</h1>

          <p className="mb-8 max-w-md text-lg text-muted-foreground">
            Soon you will be able to connect your eBay accounts and automate product uploads
            just like Etsy. We&apos;re working hard to bring you this feature.
          </p>

          <div className="mb-8 rounded-lg border border-border bg-muted/50 p-6">
            <h3 className="mb-3 font-semibold">Planned Features:</h3>
            <ul className="space-y-2 text-left text-sm text-muted-foreground">
              <li className="flex items-center">
                <span className="mr-2 text-primary">✓</span>
                Multi-store eBay account support
              </li>
              <li className="flex items-center">
                <span className="mr-2 text-primary">✓</span>
                Automated product listing uploads
              </li>
              <li className="flex items-center">
                <span className="mr-2 text-primary">✓</span>
                Integration with AI tools
              </li>
              <li className="flex items-center">
                <span className="mr-2 text-primary">✓</span>
                Category management
              </li>
              <li className="flex items-center">
                <span className="mr-2 text-primary">✓</span>
                Competitive pricing similar to Etsy
              </li>
            </ul>
          </div>

          <Button onClick={handleNotify} size="lg" disabled>
            <Bell className="mr-2 h-4 w-4" />
            Notify me when eBay automation is ready
          </Button>

          <p className="mt-4 text-sm text-muted-foreground">
            We&apos;ll let you know as soon as this feature becomes available
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
