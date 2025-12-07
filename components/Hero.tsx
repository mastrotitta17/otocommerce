import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function Hero() {
  return (
    <section className="container mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Automate your Etsy and eBay stores with AI
        </h1>

        <p className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl">
          Connect your Etsy stores, generate professional product titles and images with AI,
          and automate your entire e-commerce workflow. Scale your business without the manual work.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button size="lg" className="w-full sm:w-auto">
              Get started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-3xl font-bold text-primary">10+</div>
            <div className="mt-1 text-sm text-muted-foreground">Free AI generations</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-3xl font-bold text-primary">24/7</div>
            <div className="mt-1 text-sm text-muted-foreground">Automated workflows</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-3xl font-bold text-primary">10</div>
            <div className="mt-1 text-sm text-muted-foreground">Stores per account</div>
          </div>
        </div>
      </div>
    </section>
  );
}
