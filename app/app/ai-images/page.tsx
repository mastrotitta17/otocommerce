'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import FastImageGenerator from '@/components/tools/FastImageGenerator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

/* ===================== TYPES ===================== */

type ImageMode = 'model' | 'usage' | 'alt';
type JobStatus = 'pending' | 'processing' | 'done' | 'error' | 'timeout';

type SlowLibraryItem = {
  id: string; // jobId
  status: JobStatus;
  previewUrl: string; // upload preview
  imageUrl?: string; // final result
  startedAt: number;
  error?: string;
};

/* ===================== HELPERS ===================== */

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

// basit concurrency limiter (aynı anda N tane fetch)
async function runWithConcurrency<T>(
  tasks: Array<() => Promise<T>>,
  concurrency: number
): Promise<T[]> {
  const results: T[] = [];
  let idx = 0;

  async function worker() {
    while (idx < tasks.length) {
      const current = idx++;
      const res = await tasks[current]();
      results[current] = res;
    }
  }

  const workers = Array.from({ length: Math.max(1, concurrency) }, () => worker());
  await Promise.all(workers);
  return results;
}

/* ===================== SLOW GENERATOR ===================== */

function SlowImageGenerator({
  onJobCreated,
}: {
  onJobCreated: (job: SlowLibraryItem) => void;
}) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [mode, setMode] = useState<ImageMode>('model');
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const presets: Record<ImageMode, string> = useMemo(
    () => ({
      model:
        'Create a realistic e-commerce product photo with a human model holding this product. Studio lighting, clean background, ultra-detailed.',
      usage:
        'Show this product being actively used in a real-life environment with natural lighting, lifestyle photography.',
      alt:
        'Place this product in a creative alternative environment that increases conversion, cinematic lighting.',
    }),
    []
  );

  useEffect(() => {
    // sayfa ilk açılışta default prompt doldur
    if (!prompt) setPrompt(presets[mode]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const generate = async () => {
    if (!imageFile) {
      setError('Görsel zorunlu.');
      return;
    }
    if (!prompt.trim()) {
      setError('Prompt zorunlu.');
      return;
    }

    setError(null);
    setIsStarting(true);

    try {
      const imageBase64 = await fileToBase64(imageFile);

      const res = await fetch('/api/slow_image/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), mode, imageBase64 }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.jobId) {
        throw new Error(data?.error || `Start failed (${res.status})`);
      }

      const jobId = String(data.jobId);

      onJobCreated({
        id: jobId,
        status: 'pending',
        previewUrl: preview,
        startedAt: Date.now(),
      });
    } catch (e: any) {
      setError(e?.message || 'Job başlatılamadı');
    } finally {
      setIsStarting(false);
    }
  };

  const onPickFile: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;

    if (preview) URL.revokeObjectURL(preview);
    setImageFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  };

  const onModeClick = (m: ImageMode) => {
    setMode(m);
    setPrompt(presets[m]);
  };

  return (
  <Card className="h-fit">
    <CardHeader>
      <CardTitle>Slow Image Generator</CardTitle>
      <CardDescription>High quality image generation</CardDescription>
    </CardHeader>

    <CardContent className="space-y-4">
      {/* Upload */}
      <div>
        <Label>Upload Image</Label>
        <input type="file" accept="image/*" onChange={onPickFile} />
      </div>

      {/* Mode */}
      <div className="flex gap-2">
        {(['model', 'usage', 'alt'] as ImageMode[]).map((m) => (
          <Button
            key={m}
            variant={mode === m ? 'default' : 'outline'}
            onClick={() => onModeClick(m)}
          >
            {m}
          </Button>
        ))}
      </div>

      <Textarea
        rows={4}              // Fast kaçsa onu yaz (8 / 10 vs)
        className="min-h-[90px]"  // ekstra garanti (istersen)
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Prompt here..."
      />

      {/* Generate */}
      <Button onClick={generate} className="w-full" disabled={isStarting}>
        {isStarting ? 'Starting...' : 'Generate Image (High Quality)'}
      </Button>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {/* Upload preview (Fast gibi: en altta) */}
      {preview ? (
        <div className="aspect-square bg-muted rounded border overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            className="w-full h-full object-contain bg-white"
            alt="Uploaded"
          />
        </div>
      ) : (
        <div className="aspect-square bg-muted rounded border flex items-center justify-center">
          <p className="text-muted-foreground text-sm">
            Upload preview will appear here
          </p>
        </div>
      )}
    </CardContent>
  </Card>
);

}

/* ===================== LIBRARY COLUMN ===================== */

function LibraryColumn({
  title,
  items,
  emptyText,
  isSlow,
}: {
  title: string;
  items: Array<
    | { id: string; status: 'done'; imageUrl: string; previewUrl: string }
    | SlowLibraryItem
  >;
  emptyText: string;
  isSlow?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-muted-foreground">{items.length}/5</span>
      </div>

      {items.length === 0 && (
        <div className="rounded border p-3 text-xs text-muted-foreground">{emptyText}</div>
      )}

      <div className="space-y-3">
        {items.map((item, idx) => {
          const url = (item as any).imageUrl || (item as any).previewUrl;
          const status = (item as any).status as JobStatus;

          return (
            <div key={(item as any).id} className="rounded-lg border bg-background overflow-hidden relative">
              <div className="aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${title} ${idx + 1}`}
                  className={`h-full w-full object-cover ${status !== 'done' ? 'opacity-60' : ''}`}
                />
              </div>

              {isSlow && status !== 'done' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-black/70 text-white text-xs px-3 py-1 rounded">
                    {status.toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between p-2">
                <span className="text-xs text-muted-foreground">#{idx + 1}</span>

                {/* DONE ise indir */}
                {status === 'done' && (
                  <a
                    href={url}
                    download={`listflow-${title.includes('Fast') ? 'fast' : 'slow'}-${idx + 1}.png`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-black hover:opacity-90"
                  >
                    Download
                  </a>
                )}

                {/* pending/proc ise küçük yazı */}
                {status !== 'done' && (
                  <span className="text-xs text-muted-foreground">
                    Working...
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== PAGE ===================== */

export default function AiImagesPage() {
  const [fastHistory, setFastHistory] = useState<string[]>([]);
  const [slowHistory, setSlowHistory] = useState<SlowLibraryItem[]>([]);

  // polling loop state
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingRef = useRef(false);
  const slowRef = useRef<SlowLibraryItem[]>([]);
  useEffect(() => {
    slowRef.current = slowHistory;
  }, [slowHistory]);

  const stopPolling = () => {
    if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    pollTimerRef.current = null;
  };

  const scheduleNextPoll = (ms: number) => {
    stopPolling();
    pollTimerRef.current = setTimeout(() => {
      void pollLoop();
    }, ms);
  };

  const pollLoop = async () => {
    if (isPollingRef.current) return; // overlap yok
    isPollingRef.current = true;

    try {
      const now = Date.now();
      const pendingJobs = slowRef.current.filter(
        (j) => j.status === 'pending' || j.status === 'processing'
      );

      if (pendingJobs.length === 0) {
        stopPolling();
        return;
      }

      // timeout kontrolü (10 dk)
      const timedOutIds: string[] = [];
      pendingJobs.forEach((j) => {
        if (now - j.startedAt > 15 * 60 * 1000) timedOutIds.push(j.id);
      });

      if (timedOutIds.length) {
        setSlowHistory((prev) =>
          prev.map((j) => (timedOutIds.includes(j.id) ? { ...j, status: 'timeout' } : j))
        );
      }

      const stillPending = pendingJobs.filter((j) => !timedOutIds.includes(j.id));
      if (stillPending.length === 0) {
        scheduleNextPoll(30_000);
        return;
      }

      // concurrency=2 ile status çek
      const tasks = stillPending.map((job) => async () => {
        const res = await fetch(`/api/slow_image/status?jobId=${encodeURIComponent(job.id)}`, {
          cache: 'no-store',
        });
        const data = await res.json().catch(() => ({}));
        return { jobId: job.id, ok: res.ok, data };
      });

      const results = await runWithConcurrency(tasks, 2);

      // sonuçları uygula
      setSlowHistory((prev) => {
        const map = new Map(prev.map((j) => [j.id, j]));
        for (const r of results) {
          const item = map.get(r.jobId);
          if (!item) continue;

          if (!r.ok) {
            map.set(r.jobId, { ...item, status: 'error', error: r.data?.error || 'Status error' });
            continue;
          }

          const st = String(r.data?.status || 'pending') as JobStatus;
          const imageUrl = typeof r.data?.imageUrl === 'string' ? r.data.imageUrl : undefined;

          if (st === 'done' && imageUrl) {
            map.set(r.jobId, { ...item, status: 'done', imageUrl });
          } else if (st === 'error') {
            map.set(r.jobId, { ...item, status: 'error', error: r.data?.error || 'Job error' });
          } else if (st === 'processing') {
            map.set(r.jobId, { ...item, status: 'processing' });
          } else {
            map.set(r.jobId, { ...item, status: 'pending' });
          }
        }

        // sıralamayı koru
        return prev.map((j) => map.get(j.id)!).slice(0, 5);
      });
    } catch {
      // sessiz geç; bir sonraki döngüde tekrar deneriz
    } finally {
      isPollingRef.current = false;
      // pending varsa tekrar planla
      const hasPending = slowRef.current.some((j) => j.status === 'pending' || j.status === 'processing');
      if (hasPending) scheduleNextPoll(30_000);
    }
  };

  useEffect(() => {
    // sayfa kapanınca temizle
    return () => stopPolling();
  }, []);

  const onSlowJobCreated = (job: SlowLibraryItem) => {
    setSlowHistory((prev) => [job, ...prev].slice(0, 5));
    // hemen bir poll başlat (beklemeden)
    scheduleNextPoll(300);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">AI Images</h1>
        <p className="text-sm text-muted-foreground">Generate product images using fast or high-quality pipelines.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[480px_420px_480px]">
        {/* LEFT: FAST */}
        <div className="xl:sticky xl:top-6 h-fit">
          <FastImageGenerator
            onGenerated={(url) => setFastHistory((p) => [url, ...p].slice(0, 5))}
          />
        </div>

        {/* CENTER: LIBRARY */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Library</CardTitle>
            <CardDescription>Last 5 generated images (Fast vs Slow)</CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <LibraryColumn
                title="Fast — Last 5"
                items={fastHistory.map((u, i) => ({
                  id: `fast-${i}`,
                  status: 'done',
                  previewUrl: u,
                  imageUrl: u,
                }))}
                emptyText="No fast images yet. Generate a few to see them here."
              />

              <LibraryColumn
                title="Slow — Last 5"
                items={slowHistory}
                emptyText="No slow images yet. Generate a few to see them here."
                isSlow
              />
            </div>
          </CardContent>
        </Card>

        {/* RIGHT: SLOW */}
        <div className="xl:sticky xl:top-6 h-fit">
          <SlowImageGenerator onJobCreated={onSlowJobCreated} />
        </div>
      </div>
    </div>
  );
}
