import { Sparkles, Store, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function Features() {
  const features = [
    {
      icon: Sparkles,
      title: 'AI Tools',
      description: 'Generate SEO-friendly product titles and stunning images with our AI-powered tools. Perfect your listings in seconds.',
      status: 'Available',
    },
    {
      icon: Store,
      title: 'Etsy Automation',
      description: 'Connect your Etsy stores and automate product uploads. Support for multiple stores across 10 different categories.',
      status: 'Available',
    },
    {
      icon: ShoppingCart,
      title: 'eBay Automation',
      description: 'Soon you will be able to automate your eBay listings just like Etsy. Stay tuned for updates.',
      status: 'Coming soon',
    },
  ];

  return (
    <section className="border-t border-border bg-muted/50 py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to scale
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Powerful automation tools designed for e-commerce sellers
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="flex items-center justify-between">
                    <CardTitle>{feature.title}</CardTitle>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                      feature.status === 'Available'
                        ? 'bg-green-500/10 text-green-500'
                        : 'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {feature.status}
                    </span>
                  </div>
                  <CardDescription className="mt-2">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
