'use client';

import { useState } from 'react';
import { Sparkles, Wand, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AIToolsPage() {
  const [usedCredits, setUsedCredits] = useState(0);
  const FREE_LIMIT = 10;

  const [titleInput, setTitleInput] = useState('');
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [titleLoading, setTitleLoading] = useState(false);

  const [imageInput, setImageInput] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [imageLoading, setImageLoading] = useState(false);

  const canGenerate = usedCredits < FREE_LIMIT;

  const handleGenerateTitle = async () => {
    if (!canGenerate || !titleInput) return;

    setTitleLoading(true);

    // TODO: Send request to n8n webhook for title generation
    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockTitle = `Premium ${titleInput} - Handcrafted | Unique Design | Fast Shipping`;
    setGeneratedTitle(mockTitle);
    setUsedCredits(prev => prev + 1);
    setTitleLoading(false);
  };

  const handleGenerateImage = async () => {
    if (!canGenerate || !imageInput) return;

    setImageLoading(true);

    // TODO: Send request to n8n webhook for image generation
    await new Promise(resolve => setTimeout(resolve, 2000));

    setGeneratedImage('https://images.pexels.com/photos/1667073/pexels-photo-1667073.jpeg?auto=compress&cs=tinysrgb&w=400');
    setUsedCredits(prev => prev + 1);
    setImageLoading(false);
  };

  const handleUpgrade = () => {
    // TODO: Redirect to Stripe Checkout for billing
    alert('TODO: Connect Stripe checkout for AI Tools subscription ($30/month)');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">AI Tools</h1>
        <p className="mt-2 text-muted-foreground">
          Use AI to generate product titles and images for your listings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Free Usage Credits</span>
            <span className="text-sm font-normal text-muted-foreground">
              {usedCredits} / {FREE_LIMIT} used
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${(usedCredits / FREE_LIMIT) * 100}%` }}
            />
          </div>
          {usedCredits >= FREE_LIMIT && (
            <Alert className="mt-4">
              <Sparkles className="h-4 w-4" />
              <AlertTitle>Free credits exhausted</AlertTitle>
              <AlertDescription>
                You have used all your free AI credits. Upgrade to continue using AI tools.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Wand className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>Title Generator</CardTitle>
                <CardDescription>
                  Generate SEO-friendly titles for your products
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title-input">Describe your product</Label>
              <Input
                id="title-input"
                placeholder="e.g., Handmade crochet blanket"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                disabled={!canGenerate}
              />
            </div>

            <Button
              onClick={handleGenerateTitle}
              disabled={!canGenerate || !titleInput || titleLoading}
              className="w-full"
            >
              {titleLoading ? 'Generating...' : 'Generate title'}
            </Button>

            {generatedTitle && (
              <div className="rounded-lg border border-border bg-muted p-4">
                <p className="text-sm font-medium">Generated Title:</p>
                <p className="mt-2 text-sm">{generatedTitle}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Image className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>Image Generator</CardTitle>
                <CardDescription>
                  Generate product images with AI
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="image-input">Describe your product or style</Label>
              <Input
                id="image-input"
                placeholder="e.g., Modern macrame wall hanging"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                disabled={!canGenerate}
              />
            </div>

            <Button
              onClick={handleGenerateImage}
              disabled={!canGenerate || !imageInput || imageLoading}
              className="w-full"
            >
              {imageLoading ? 'Generating...' : 'Generate image'}
            </Button>

            <div className="aspect-square overflow-hidden rounded-lg border border-border bg-muted">
              {generatedImage ? (
                <img
                  src={generatedImage}
                  alt="Generated product"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Generated image will appear here
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="mr-2 h-5 w-5 text-primary" />
            Upgrade to Pro
          </CardTitle>
          <CardDescription>
            Unlock unlimited AI tools usage for $30/month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="mb-4 space-y-2 text-sm">
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span>
              Unlimited title generation
            </li>
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span>
              Unlimited image generation
            </li>
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span>
              Priority processing
            </li>
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span>
              Advanced AI models
            </li>
          </ul>
          <Button onClick={handleUpgrade} className="w-full" size="lg">
            Upgrade for $30/month
          </Button>
          {/* TODO: Integrate Stripe subscription for AI tools */}
        </CardContent>
      </Card>
    </div>
  );
}
