'use client';

import React, { useEffect, useState, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

type ImageMode = 'model' | 'usage' | 'alt';

type FastImageGeneratorProps = {
  onGenerated?: (url: string) => void; // ✅ NEW: parent'a bildir
};

// ===== HELPER: Dosya -> Base64 (mime type kısmı atılıyor, sadece saf base64) =====
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function FastImageGenerator({ onGenerated }: FastImageGeneratorProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string>('');
  const [imageMode, setImageMode] = useState<ImageMode>('model');
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  // ✅ Memory leak önleme: component unmount olunca preview url temizle
  useEffect(() => {
    return () => {
      if (uploadedPreview) URL.revokeObjectURL(uploadedPreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== IMAGE UPLOAD =====
  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    // eski preview varsa temizle
    if (uploadedPreview) URL.revokeObjectURL(uploadedPreview);

    setImageFile(file);
    setGeneratedImage('');
    setImageError(null);

    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedPreview(url);
    } else {
      setUploadedPreview('');
    }
  };

  // ===== MODE BUTTONS =====
  const handleImageModeClick = (mode: ImageMode) => {
    setImageMode(mode);

    let preset = '';
    if (mode === 'model') {
      preset =
        'Create a realistic e-commerce product photo with a human model holding this product. Studio lighting, clean background, ultra-detailed.';
    } else if (mode === 'usage') {
      preset =
        'Show this product being actively used in a real-life environment with natural lighting, lifestyle photography.';
    } else {
      preset =
        'Place this product in a creative alternative environment that increases conversion, cinematic lighting.';
    }

    setImagePrompt(preset);
  };

  // ===== IMAGE GENERATION (IMAGE ZORUNLU) =====
  const handleGenerateImage = async () => {
    if (!imageFile) {
      setImageError('Lütfen önce bir görsel yükleyin.');
      return;
    }

    const finalPrompt =
      imagePrompt.trim().length > 0
        ? imagePrompt.trim()
        : 'High-quality ecommerce product photo with clean background.';

    setImageError(null);
    setImageLoading(true);

    try {
      const imageBase64 = await fileToBase64(imageFile);

      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          mode: imageMode,
          imageBase64,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error('IMAGE API ERROR:', data);
        setImageError(data?.error || 'Görsel üretilemedi.');
        return;
      }

      if (!data?.imageUrl) {
        setImageError('Sunucudan geçerli bir görsel URL gelmedi.');
        return;
      }

      setGeneratedImage(data.imageUrl);

      // ✅ parent'a bildir (library için)
      onGenerated?.(data.imageUrl);
    } catch (err) {
      console.error(err);
      setImageError('Sunucu bağlantı hatası.');
    } finally {
      setImageLoading(false);
    }
  };

  const previewToShow = generatedImage || uploadedPreview;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fast Image Generator</CardTitle>
        <CardDescription>FAL + Flux AI Image System</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* IMAGE UPLOAD */}
        <div>
          <Label>Upload Image (required)</Label>
          <input type="file" accept="image/*" onChange={handleImageFileChange} />
        </div>

        {/* MODE BUTTONS */}
        <div className="flex gap-2">
          <Button
            variant={imageMode === 'model' ? 'default' : 'outline'}
            onClick={() => handleImageModeClick('model')}
          >
            Model Photo
          </Button>
          <Button
            variant={imageMode === 'usage' ? 'default' : 'outline'}
            onClick={() => handleImageModeClick('usage')}
          >
            Usage Scene
          </Button>
          <Button
            variant={imageMode === 'alt' ? 'default' : 'outline'}
            onClick={() => handleImageModeClick('alt')}
          >
            Different Env
          </Button>
        </div>

        {/* PROMPT */}
        <Textarea
          rows={4}
          value={imagePrompt}
          onChange={(e) => setImagePrompt(e.target.value)}
          placeholder="Prompt here..."
        />

        {/* GENERATE */}
        <Button onClick={handleGenerateImage} className="w-full">
          {imageLoading ? 'Generating...' : 'Generate Image'}
        </Button>

        {imageError && <p className="text-red-500">{imageError}</p>}

        {/* RESULT */}
        <div className="aspect-square bg-muted rounded flex items-center justify-center overflow-hidden">
          {previewToShow ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewToShow}
              className="w-full h-full object-cover"
              alt={generatedImage ? 'Generated' : 'Uploaded Preview'}
            />
          ) : (
            <p className="text-muted-foreground">Generated image will appear here</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
