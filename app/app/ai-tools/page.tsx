'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AIToolsPage() {
  const [usedCredits, setUsedCredits] = useState(0);
  const FREE_LIMIT = 10;

  const canGenerate = usedCredits < FREE_LIMIT;

  // ===== TITLE GENERATOR STATE (aynı) =====
  const [titleInput, setTitleInput] = useState('');
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [generatedDescription, setGeneratedDescription] = useState('');
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [titleLoading, setTitleLoading] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  // ===== KEYWORD TOOL STATE (şimdilik placeholder) =====
  const [keywordSeed, setKeywordSeed] = useState('');
  const [keywordLoading, setKeywordLoading] = useState(false);
  const [keywordError, setKeywordError] = useState<string | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);

  // ===== TITLE GENERATOR =====
  const handleGenerateTitle = async () => {
    if (!canGenerate || !titleInput.trim()) return;

    setTitleLoading(true);
    setTitleError(null);

    try {
      const res = await fetch('/api/generate-etsy-seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: titleInput }),
      });

      const data = await res.json();

      if (!res.ok) {
        setTitleError(data?.error || 'Bir hata oluştu.');
        return;
      }

      setGeneratedTitle(data.title || '');
      setGeneratedDescription(data.description || '');
      setGeneratedTags(Array.isArray(data.tags) ? data.tags : []);
      setUsedCredits((prev) => prev + 1);
    } catch (err) {
      console.error(err);
      setTitleError('Sunucuya bağlanırken hata oluştu.');
    } finally {
      setTitleLoading(false);
    }
  };

  // ===== KEYWORD TOOL (şimdilik mock) =====
  const handleFindKeywords = async () => {
    if (!keywordSeed.trim()) return;

    // Şimdilik kredi düşürme yok (istersen ekleriz)
    setKeywordLoading(true);
    setKeywordError(null);

    try {
      // TODO: ileride burayı gerçek API'ye bağlarız
      // Şimdilik mock sonuç:
      const seed = keywordSeed.trim();
      setKeywords([
        `${seed} gift`,
        `${seed} handmade`,
        `${seed} for her`,
        `${seed} for him`,
        `${seed} home decor`,
        `${seed} wall art`,
        `${seed} custom`,
        `${seed} personalized`,
        `${seed} boho`,
        `${seed} minimal`,
      ]);
    } catch (e) {
      console.error(e);
      setKeywordError('Bir hata oluştu.');
    } finally {
      setKeywordLoading(false);
    }
  };

  const handleUpgrade = () => {
    alert('Stripe eklenecek');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">AI Title</h1>
        <p className="mt-2 text-muted-foreground">
          Generate SEO titles and research keywords.
        </p>
      </div>

      {/* ===== CREDITS (aynı) ===== */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Free Credits</span>
            <span className="text-sm text-muted-foreground">
              {usedCredits} / {FREE_LIMIT}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-2 bg-secondary rounded">
            <div
              className="h-full bg-primary rounded transition-all"
              style={{ width: `${(usedCredits / FREE_LIMIT) * 100}%` }}
            />
          </div>
          {usedCredits >= FREE_LIMIT && (
            <Alert className="mt-4">
              <AlertTitle>Credits Finished</AlertTitle>
              <AlertDescription>
                Upgrade to continue using AI tools.
                <div className="mt-3">
                  <Button onClick={handleUpgrade}>Upgrade</Button>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* ===== TITLE GENERATOR (aynı kalıyor) ===== */}
        <Card>
          <CardHeader>
            <CardTitle>Title Generator</CardTitle>
            <CardDescription>SEO Etsy title, description, tags</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Describe your product"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
            />

            <Button onClick={handleGenerateTitle} className="w-full" disabled={!canGenerate}>
              {titleLoading ? 'Generating...' : 'Generate'}
            </Button>

            {!canGenerate && (
              <p className="text-sm text-muted-foreground">
                Free credits finished. Please upgrade.
              </p>
            )}

            {titleError && <p className="text-red-500 text-sm">{titleError}</p>}

            {generatedTitle && (
              <div className="border p-4 rounded bg-muted space-y-2">
                <div><b>Title:</b> {generatedTitle}</div>
                <div><b>Description:</b> {generatedDescription}</div>
                <div><b>Tags:</b> {generatedTags.join(', ')}</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ===== KEYWORD RESEARCH TOOL (yeni sağ taraf) ===== */}
        <Card>
          <CardHeader>
            <CardTitle>Keyword Research Tool</CardTitle>
            <CardDescription>Keywords + tags ideas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Seed keyword (e.g. crochet keychain)"
              value={keywordSeed}
              onChange={(e) => setKeywordSeed(e.target.value)}
            />

            <Button onClick={handleFindKeywords} className="w-full">
              {keywordLoading ? 'Searching...' : 'Find Keywords'}
            </Button>

            {keywordError && <p className="text-red-500 text-sm">{keywordError}</p>}

            {keywords.length > 0 && (
              <div className="border p-4 rounded bg-muted space-y-2">
                <b>Results:</b>
                <div className="text-sm text-muted-foreground">
                  {keywords.join(', ')}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
