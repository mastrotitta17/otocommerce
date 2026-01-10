import { Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function Pricing() {
  const plans = [
    {
      name: 'AI Tools',
      price: '$30 USD',
      period: 'per month',
      description: 'Unlimited access to AI-powered title and image generators',
      features: [
        '5-10 free generations to try',
        'Unlimited AI title generation',
        'Unlimited AI image generation',
        'SEO-optimized results',
        'High-quality outputs',
      ],
    },
    {
      name: 'Etsy Automation',
      price: '$100 USD',
      period: 'first store/month',
      description: 'Automate your Etsy store product uploads and management',
      features: [
        'First store: $100/month',
        'Additional stores: +$50/month each',
        'Up to 10 stores per account',
        '10 product categories',
        'Automated product uploads',
        '24/7 workflow automation',
      ],
      highlight: true,
    },
    {
      name: 'eBay Automation',
      price: 'Coming soon',
      period: '',
      description: 'eBay automation features will be available soon',
      features: [
        'Automated product uploads',
        'Multi-store support',
        'Category management',
        'Integration with AI tools',
        'Pricing to be announced',
      ],
      disabled: true,
    },
  ];

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Choose the tools that fit your business needs
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.highlight ? 'border-primary shadow-lg' : ''}
            >
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>

                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.period && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      {plan.period}
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <Check className="mr-3 h-5 w-5 shrink-0 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/register" className="mt-6 block">
                  <Button
                    className="w-full"
                    variant={plan.highlight ? 'default' : 'outline'}
                    disabled={plan.disabled}
                  >
                    {plan.disabled ? 'Coming soon' : 'Get started'}
                  </Button>
                </Link>

                {/* Stripe loves seeing this near the CTA */}
                <p className="mt-3 text-xs text-muted-foreground text-center">
                  Payments are securely processed by Stripe.
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stripe-required clarity block */}
        <div className="mx-auto mt-10 max-w-3xl text-center text-sm text-muted-foreground space-y-2 leading-6">
          <p>Subscriptions automatically renew unless cancelled.</p>
          <p>You can cancel your subscription at any time from your dashboard.</p>
          <p>Billing is monthly or yearly, depending on the plan you select.</p>
          <p>
            Refunds are subject to our{' '}
            <Link className="underline hover:no-underline" href="/refund-policy">
              Refund Policy
            </Link>
            .
          </p>
          <p>
            Payments are securely processed by Stripe. We do not store credit card
            details.
          </p>
        </div>
      </div>
    </section>
  );
}
