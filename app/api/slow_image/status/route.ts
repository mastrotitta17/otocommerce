import { NextResponse } from 'next/server';

type JobStatus = 'pending' | 'processing' | 'done' | 'error';

function normalizeStatus(s: any): JobStatus {
  const v = String(s || '').toLowerCase().trim();
  if (v === 'done' || v === 'success' || v === 'completed') return 'done';
  if (v === 'error' || v === 'failed' || v === 'fail') return 'error';
  if (v === 'processing' || v === 'running' || v === 'in_progress' || v === 'in-progress')
    return 'processing';
  return 'pending';
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');
    const debug = searchParams.get('debug') === '1';

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    const n8nUrl = process.env.N8N_SLOW_JOB_STATUS_URL;
    if (!n8nUrl) {
      return NextResponse.json({ error: 'N8N_SLOW_JOB_STATUS_URL missing' }, { status: 500 });
    }

    // 60sn timeout (5 job’da n8n yavaşlayabiliyor)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    const res = await fetch(`${n8nUrl}?jobId=${encodeURIComponent(jobId)}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(process.env.N8N_API_KEY ? { Authorization: `Bearer ${process.env.N8N_API_KEY}` } : {}),
      },
      signal: controller.signal,
      cache: 'no-store',
    }).finally(() => clearTimeout(timeout));

    const raw = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { error: raw?.error || 'Failed to get status', raw: debug ? raw : undefined },
        { status: res.status }
      );
    }

    // n8n bazen imageUrl yerine image_url döndürebiliyor -> ikisini de yakala
    const imageUrl =
      typeof raw?.imageUrl === 'string'
        ? raw.imageUrl.trim()
        : typeof raw?.image_url === 'string'
          ? raw.image_url.trim()
          : undefined;

    const normalized = {
      jobId: String(raw?.jobId ?? jobId),
      status: normalizeStatus(raw?.status),
      imageUrl,
      error: typeof raw?.error === 'string' ? raw.error.trim() : undefined,
      raw: debug ? raw : undefined,
    };

    return NextResponse.json(normalized);
  } catch (e: any) {
    const msg = e?.name === 'AbortError' ? 'Timeout while checking status' : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
