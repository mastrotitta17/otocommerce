"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Price = {
  min: number | null;
  max: number | null;
  currency?: string;
  raw?: string;
};

type Product = {
  product_id?: string;
  url?: string;
  domain?: string;
  title?: string;
  description?: string;
  images?: string[];
  price?: Price;
  desc_url?: string;
};

type ApiResponse = {
  ok: boolean;
  product?: Product;
  error?: string;
  debug?: any;
};

// ✅ UI'nın render edeceği final shape (biz normalize edip buna sokacağız)
type EtsyFinalJson = {
  image0?: string;
  image1?: string;
  image2?: string;
  image3?: string;
  image4?: string;
  title?: string;
  description?: string;
  tags?: string[] | string;

  // yeni n8n shape support (opsiyonel)
  generatedImages?: string[];
  etsy?: {
    title?: string;
    description?: string;
    tags?: string[] | string;
  };
};

type FetchResultResponse = {
  ok?: boolean;
  status?: "in_progress" | "done" | "error";
  requestId?: string;
  resultJson?: any;
  error?: string;
};

function downloadUrl(url: string, filename?: string) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.download = filename || "image";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// ✅ KRİTİK: n8n'den gelen (yeni/Eski/karışık) her şeyi UI'ın anlayacağı hale çevir
function normalizeFinal(input: any): EtsyFinalJson {
  let x = input;

  // n8n bazen array dönüyor
  if (Array.isArray(x)) x = x[0] ?? {};

  // bazen wrapper geliyor
  if (x?.resultJson) x = x.resultJson;

  const out: EtsyFinalJson = {};

  // 1) generatedImages -> image0..4
  const gi: string[] = Array.isArray(x?.generatedImages) ? x.generatedImages : [];
  if (gi.length) {
    out.generatedImages = gi;
    out.image0 = gi[0];
    out.image1 = gi[1];
    out.image2 = gi[2];
    out.image3 = gi[3];
    out.image4 = gi[4];
  }

  // 2) etsy nested -> flat title/description/tags
  const et = x?.etsy || {};
  const title = (et?.title ?? x?.title ?? "") as string;
  const description = (et?.description ?? x?.description ?? "") as string;
  const tags = et?.tags ?? x?.tags;

  if (title) out.title = String(title);
  if (description) out.description = String(description);

  // tags hem string hem array gelebilir
  if (Array.isArray(tags)) out.tags = tags.map((t) => String(t).trim()).filter(Boolean);
  else if (typeof tags === "string") out.tags = tags;

  // 3) eski image0..4 zaten varsa (gi yoksa) onu koru
  out.image0 = out.image0 || x?.image0;
  out.image1 = out.image1 || x?.image1;
  out.image2 = out.image2 || x?.image2;
  out.image3 = out.image3 || x?.image3;
  out.image4 = out.image4 || x?.image4;

  // 4) nested etsy objesini de sakla (opsiyonel)
  if (x?.etsy) out.etsy = x.etsy;

  return out;
}

function ProductPreview({
  product,
  selectedImages,
  onToggleImage,
  maxSelected,
}: {
  product: Product;
  selectedImages: string[];
  onToggleImage: (src: string) => void;
  maxSelected: number;
}) {
  const images = Array.isArray(product.images) ? product.images : [];
  const title = (product.title || "").trim();
  const description = (product.description || "").trim();

  const priceText = useMemo(() => {
    const min = product.price?.min;
    const cur = product.price?.currency || "";
    if (min == null || Number.isNaN(Number(min))) return "";
    return `${min} ${cur}`.trim();
  }, [product.price]);

  const selectedSet = useMemo(() => new Set(selectedImages || []), [selectedImages]);

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-background p-2">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Images</div>
          <div className="text-xs text-muted-foreground">
            Selected:{" "}
            <span className="font-medium text-foreground">
              {selectedImages.length}/{maxSelected}
            </span>
          </div>
        </div>

        {images.length ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.slice(0, 32).map((src, idx) => {
              const isSelected = selectedSet.has(src);
              const disabled = !isSelected && selectedImages.length >= maxSelected;

              return (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => onToggleImage(src)}
                  disabled={disabled}
                  className={[
                    "relative h-28 w-28 flex-none overflow-hidden rounded-md border",
                    "focus:outline-none focus:ring-2 focus:ring-white/40",
                    disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
                    isSelected ? "ring-2 ring-white" : "",
                  ].join(" ")}
                  title={
                    disabled
                      ? `Max ${maxSelected} images selected`
                      : isSelected
                      ? "Deselect"
                      : "Select"
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`product-${idx}`} className="h-full w-full object-cover" loading="lazy" />

                  <div
                    className={[
                      "absolute inset-0 transition",
                      isSelected ? "bg-black/35" : "bg-black/0 hover:bg-black/15",
                    ].join(" ")}
                  />

                  <div
                    className={[
                      "absolute right-1 top-1 rounded-full border px-2 py-0.5 text-[10px]",
                      isSelected ? "bg-white text-black border-white" : "bg-black/40 text-white border-white/30",
                    ].join(" ")}
                  >
                    {isSelected ? "Selected" : "Select"}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-3 text-xs text-muted-foreground">No images found.</div>
        )}
      </div>

      <div className="space-y-1">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Title</div>
        <div className="text-sm font-semibold leading-snug">{title || "-"}</div>
      </div>

      {priceText ? (
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Price</div>
          <div className="text-sm">{priceText}</div>
        </div>
      ) : null}

      <div className="space-y-1">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Description</div>
        <div className="text-sm text-muted-foreground whitespace-pre-wrap">{description || "-"}</div>
      </div>

      <div className="pt-2 text-[11px] text-muted-foreground border-t">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {product.product_id ? <span>ID: {product.product_id}</span> : null}
          {product.domain ? <span>Domain: {product.domain}</span> : null}
          {product.url ? (
            <a className="underline" href={product.url} target="_blank" rel="noreferrer">
              Open on AliExpress
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function EtsyOutput({
  finalJson,
  status,
  loading,
  error,
}: {
  finalJson: EtsyFinalJson | null;
  status: "idle" | "in_progress" | "done" | "error";
  loading: boolean;
  error: string;
}) {
  const generatedImages = useMemo(() => {
    const j = finalJson || {};
    // ✅ önce generatedImages, yoksa image0..4
    const fromArray = Array.isArray(j.generatedImages) ? j.generatedImages : [];
    if (fromArray.length) return fromArray.filter(Boolean) as string[];
    return [j.image0, j.image1, j.image2, j.image3, j.image4].filter(Boolean) as string[];
  }, [finalJson]);

  const title = (finalJson?.title || finalJson?.etsy?.title || "").trim();
  const description = (finalJson?.description || finalJson?.etsy?.description || "").trim();

  const tags = useMemo(() => {
    const raw: any = finalJson?.etsy?.tags ?? finalJson?.tags;

    if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean);
    if (typeof raw === "string") return raw.split(",").map((t) => t.trim()).filter(Boolean);
    return [];
  }, [finalJson]);

  async function copyText(text: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  }

  return (
    <div className="rounded-md border bg-muted/30 p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Etsy Output</div>
        {status === "in_progress" ? (
          <div className="text-xs text-muted-foreground">Working… (auto-check every 60s)</div>
        ) : null}
      </div>

      {error ? (
        <div className="mt-3 text-red-400">{error}</div>
      ) : finalJson ? (
        <div className="mt-3 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Generated Images</div>
              <div className="text-xs text-muted-foreground">
                {generatedImages.length ? `${generatedImages.length} image(s)` : "—"}
              </div>
            </div>

            {generatedImages.length ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {generatedImages.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="h-28 w-28 flex-none rounded-md border bg-background overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`generated-${idx}`} className="h-full w-full object-cover" loading="lazy" />
                    <div className="flex gap-1 border-t bg-background p-1">
                      <button
                        type="button"
                        className="flex-1 rounded-md border px-2 py-1 text-[11px] hover:bg-muted"
                        onClick={() => copyText(src)}
                        title="Copy URL"
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        className="flex-1 rounded-md border px-2 py-1 text-[11px] hover:bg-muted"
                        onClick={() => downloadUrl(src, `etsy-image-${idx + 1}.png`)}
                        title="Download"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">No generated images returned (timeout or partial results).</div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Etsy Title</div>
              <button
                type="button"
                className="rounded-md border px-2 py-1 text-[11px] hover:bg-muted disabled:opacity-50"
                onClick={() => copyText(title)}
                disabled={!title}
              >
                Copy
              </button>
            </div>
            <div className="rounded-md border bg-background p-2 text-sm">
              {title || <span className="text-muted-foreground">—</span>}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Etsy Description</div>
              <button
                type="button"
                className="rounded-md border px-2 py-1 text-[11px] hover:bg-muted disabled:opacity-50"
                onClick={() => copyText(description)}
                disabled={!description}
              >
                Copy
              </button>
            </div>
            <div className="max-h-56 overflow-auto rounded-md border bg-background p-2 text-sm whitespace-pre-wrap">
              {description || <span className="text-muted-foreground">—</span>}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Etsy Tags</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-md border px-2 py-1 text-[11px] hover:bg-muted disabled:opacity-50"
                  onClick={() => copyText(tags.join(", "))}
                  disabled={!tags.length}
                  title="Copy as CSV"
                >
                  Copy CSV
                </button>
                <button
                  type="button"
                  className="rounded-md border px-2 py-1 text-[11px] hover:bg-muted disabled:opacity-50"
                  onClick={() => copyText(tags.join("\n"))}
                  disabled={!tags.length}
                  title="Copy one per line"
                >
                  Copy Lines
                </button>
              </div>
            </div>

            {tags.length ? (
              <div className="flex flex-wrap gap-2">
                {tags.map((t, i) => (
                  <button
                    key={`${t}-${i}`}
                    type="button"
                    className="rounded-full border bg-background px-3 py-1 text-xs hover:bg-muted"
                    onClick={() => copyText(t)}
                    title="Click to copy"
                  >
                    {t}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">—</div>
            )}
          </div>
        </div>
      ) : status === "in_progress" ? (
        <div className="mt-3 text-muted-foreground">
          Results generating… This can take ~20 minutes. (Auto-checking every 60s)
        </div>
      ) : (
        <div className="mt-3 text-muted-foreground">Etsy-ready output (title/description/tags/images) will appear here...</div>
      )}
    </div>
  );
}

export default function DropPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [productJson, setProductJson] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string>("");

  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  const [adaptLoading, setAdaptLoading] = useState(false);
  const [adaptError, setAdaptError] = useState("");
  const [adaptStatus, setAdaptStatus] = useState<"idle" | "in_progress" | "done" | "error">("idle");
  const [requestId, setRequestId] = useState<string>("");
  const [etsyFinal, setEtsyFinal] = useState<EtsyFinalJson | null>(null);

  const pollTimerRef = useRef<any>(null);
  const pollStartedAtRef = useRef<number>(0);

  const MAX_SELECTED = 5;

  function resetAdaptState() {
    setAdaptError("");
    setEtsyFinal(null);
    setRequestId("");
    setAdaptStatus("idle");
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }

  function onToggleImage(src: string) {
    setSelectedImages((prev) => {
      const exists = prev.includes(src);
      if (exists) return prev.filter((x) => x !== src);
      if (prev.length >= MAX_SELECTED) return prev;
      return [...prev, src];
    });
  }

  async function onFetch() {
    setLoading(true);
    setError("");
    setProductJson(null);
    setSelectedImages([]);
    resetAdaptState();

    try {
      const res = await fetch("/api/ai-drop/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = (await res.json()) as ApiResponse;

      if (!res.ok || data?.ok === false) setError(data?.error || "Fetch failed");
      else setProductJson(data);
    } catch (e: any) {
      setError(e?.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  async function onAdapt() {
    const product = productJson?.product;
    if (!product) return;

    setAdaptLoading(true);
    setAdaptError("");
    setEtsyFinal(null);
    setRequestId("");
    setAdaptStatus("in_progress");

    try {
      const res = await fetch("/api/ai-drop/adapt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: {
            product_id: product.product_id || "",
            url: product.url || url,
            title: product.title || "",
            description: product.description || "",
          },
          selectedImages,
          imagePrompt: "Make this image an ultra realistic Etsy product photo on a clean background.",
          maxWaitSeconds: 1200,
        }),
      });

      const data: any = await res.json();

      if (!res.ok || data?.ok === false) {
        setAdaptStatus("error");
        setAdaptError(data?.error || "Adapt failed");
        return;
      }

      const rid = String(data?.requestId || "");
      if (!rid) {
        setAdaptStatus("error");
        setAdaptError("Missing requestId from server");
        return;
      }

      setRequestId(rid);
      setAdaptStatus("in_progress");
    } catch (e: any) {
      setAdaptStatus("error");
      setAdaptError(e?.message || "Network error");
    } finally {
      setAdaptLoading(false);
    }
  }

  useEffect(() => {
    if (!requestId) return;
    if (adaptStatus !== "in_progress") return;

    pollStartedAtRef.current = Date.now();

    async function checkOnce() {
      try {
        const elapsedMs = Date.now() - pollStartedAtRef.current;
        if (elapsedMs > 45 * 60 * 1000) {
          setAdaptStatus("error");
          setAdaptError("Timeout: result not ready after 45 minutes.");
          if (pollTimerRef.current) clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          return;
        }

        const r = await fetch("/api/ai-drop/fetch-result", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId }),
        });

        const data = (await r.json()) as FetchResultResponse;

        const status = (data as any)?.status;
        const resultJson = (data as any)?.resultJson;

        if (status === "done") {
          // ✅ done geldi: normalize edip UI'a bas
          const normalized = normalizeFinal(resultJson ?? data);
          setEtsyFinal(normalized);
          setAdaptStatus("done");
          if (pollTimerRef.current) clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          return;
        }

        if (status === "error") {
          setAdaptStatus("error");
          setAdaptError((data as any)?.error || "Job failed");
          if (pollTimerRef.current) clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          return;
        }

        // ✅ in_progress: kesinlikle final basma (boş kart basmasın)
        setEtsyFinal(null);
        // adaptStatus zaten in_progress, devam

      } catch {
        // network glitch -> keep polling
      }
    }

    checkOnce();
    pollTimerRef.current = setInterval(checkOnce, 60_000);

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [requestId, adaptStatus]);

  const canAdapt =
    !!productJson?.product &&
    selectedImages.length > 0 &&
    !adaptLoading &&
    adaptStatus !== "in_progress";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Drop</h1>
        <p className="text-sm text-muted-foreground">Paste an AliExpress link → fetch data → adapt to Etsy.</p>
      </div>

      <div className="rounded-xl border bg-background p-6 space-y-4">
        <input
          className="w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none"
          placeholder="AliExpress product URL..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onFetch}
            disabled={loading || !url.trim()}
            className="w-full rounded-md bg-white px-4 py-3 text-sm font-medium text-black disabled:opacity-50"
          >
            {loading ? "Fetching..." : "Fetch Product"}
          </button>

          <button
            onClick={onAdapt}
            disabled={!canAdapt}
            className="w-full rounded-md border px-4 py-3 text-sm font-medium disabled:opacity-50"
            title={
              !productJson?.product
                ? "Fetch a product first"
                : selectedImages.length === 0
                ? "Select up to 5 images first"
                : adaptStatus === "in_progress"
                ? "Already running"
                : ""
            }
          >
            {adaptStatus === "in_progress" ? "Generating..." : adaptLoading ? "Starting..." : "Adapt to Etsy"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border bg-muted/30 p-3 text-sm">
            {error ? (
              <div className="text-red-400">{error}</div>
            ) : productJson?.product ? (
              <ProductPreview
                product={productJson.product}
                selectedImages={selectedImages}
                onToggleImage={onToggleImage}
                maxSelected={MAX_SELECTED}
              />
            ) : (
              <div className="text-muted-foreground">Product data (title/price/description/images) will appear here...</div>
            )}
          </div>

          <EtsyOutput finalJson={etsyFinal} status={adaptStatus} loading={adaptLoading} error={adaptError} />
        </div>
      </div>
    </div>
  );
}
