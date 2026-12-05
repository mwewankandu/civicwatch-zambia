"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { areaFor, cityCenter } from "@/lib/areas";
import { MapView } from "@/components/map-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBytes } from "@/lib/format";
import { t } from "@/lib/i18n";
import { categories, cleanlinessCategories, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const fieldClass = "h-12 px-3 text-base md:text-base";

async function compressImage(file: File): Promise<{ file: File; note: string }> {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1280;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.72));
  if (!blob) throw new Error("blob");
  const compressed = new File([blob], "photo.jpg", { type: "image/jpeg" });
  const note = `${t("report.photoReady", { size: formatBytes(compressed.size) })} (${t("report.photoWas", { size: formatBytes(file.size) })})`;
  return { file: compressed, note };
}

export function ReportForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("waste");
  const [lat, setLat] = useState(cityCenter.lat);
  const [lng, setLng] = useState(cityCenter.lng);
  const [recenterToken, setRecenterToken] = useState(0);
  const [gpsNote, setGpsNote] = useState(t("report.dragHint"));
  const [locating, setLocating] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>(initialError);
  const [field, setField] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const area = useMemo(() => areaFor(lat, lng), [lat, lng]);

  async function onPhoto(file: File | undefined) {
    setPhotoNote(null);
    setPreview(null);
    setPhoto(null);
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setField("photo");
      setError(t("errors.photo_type"));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setField("photo");
      setError(t("errors.photo_large"));
      return;
    }
    try {
      const result = await compressImage(file);
      setPhoto(result.file);
      setPhotoNote(result.note);
      setPreview(URL.createObjectURL(result.file));
      setError(undefined);
    } catch {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
      setPhotoNote(t("report.photoHelp"));
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setGpsNote(t("report.locateFailed"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setRecenterToken((value) => value + 1);
        setGpsNote(t("report.located"));
        setLocating(false);
      },
      () => {
        setGpsNote(t("report.locateFailed"));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(undefined);
    const form = new FormData(event.currentTarget);
    form.delete("response");
    form.set("category", category);
    form.set("latitude", String(lat));
    form.set("longitude", String(lng));
    if (photo) form.set("photo", photo);
    try {
      const response = await fetch("/api/reports", { method: "POST", body: form });
      const body = (await response.json()) as { reference?: string; error?: string; field?: string; code?: string };
      if (!response.ok || !body.reference) {
        setError(body.error || t("errors.unexpected"));
        setField(body.field);
        setSending(false);
        return;
      }
      router.push(`/report/sent?ref=${encodeURIComponent(body.reference)}`);
    } catch {
      setError(t("errors.unexpected"));
      setSending(false);
    }
  }

  const cleanup = categories.filter((item) =>
    (cleanlinessCategories as readonly string[]).includes(item),
  );
  const roads = categories.filter(
    (item) => !(cleanlinessCategories as readonly string[]).includes(item),
  );

  return (
    <form
      className="space-y-6"
      action="/api/reports"
      method="post"
      encType="multipart/form-data"
      onSubmit={onSubmit}
    >
      {error ? (
        <p role="alert" className="rounded-xl bg-rose-100 px-3 py-3 text-sm text-rose-950">
          {error}
        </p>
      ) : null}

      <section className="space-y-2">
        <Label htmlFor="photo">{t("report.photo")}</Label>
        <p className="text-sm text-muted-foreground">{t("report.photoHelp")}</p>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!photo}
          aria-invalid={field === "photo"}
          className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:text-sm file:text-primary-foreground"
          onChange={(event) => onPhoto(event.target.files?.[0])}
        />
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="mt-2 aspect-[4/3] w-full rounded-xl object-cover" />
        ) : null}
        {photoNote ? <p className="text-sm text-muted-foreground">{photoNote}</p> : null}
      </section>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">{t("report.category")}</legend>
        <CategoryGroup legend={t("report.cleanup")} items={cleanup} category={category} onChange={setCategory} />
        <CategoryGroup legend={t("report.roads")} items={roads} category={category} onChange={setCategory} />
      </fieldset>

      <section className="space-y-2">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium">{t("report.where")}</h2>
            <p className="text-sm text-muted-foreground">{gpsNote}</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="h-12 px-4 text-base" onClick={locate} disabled={locating}>
          {locating ? t("report.locating") : t("report.locate")}
        </Button>
        <MapView
          lat={lat}
          lng={lng}
          recenterToken={recenterToken}
          draggable
          className="h-64"
          label={t("report.mapLabel")}
          onMove={(nextLat, nextLng) => {
            setLat(nextLat);
            setLng(nextLng);
            setGpsNote(t("report.dragHint"));
          }}
        />
        <p className="text-sm text-muted-foreground">
          {t("report.areaPreview", { area })} · {lat.toFixed(5)}, {lng.toFixed(5)}
        </p>
        <input type="hidden" name="latitude" value={lat} />
        <input type="hidden" name="longitude" value={lng} />
        <Label htmlFor="landmark">{t("report.landmark")}</Label>
        <Input
          id="landmark"
          name="landmark"
          required
          minLength={3}
          maxLength={160}
          placeholder={t("report.landmarkPlaceholder")}
          aria-invalid={field === "landmark"}
          className={fieldClass}
        />
      </section>

      <section className="space-y-2">
        <Label htmlFor="description">{t("report.description")}</Label>
        <Textarea
          id="description"
          name="description"
          required
          minLength={10}
          maxLength={800}
          placeholder={t("report.descriptionPlaceholder")}
          aria-invalid={field === "description"}
          className="min-h-28 text-base md:text-base"
        />
      </section>

      <details className="rounded-xl bg-card p-3 ring-1 ring-foreground/10">
        <summary className="cursor-pointer text-sm font-medium">{t("report.contact")}</summary>
        <p className="mt-2 text-sm text-muted-foreground">{t("report.contactHelp")}</p>
        <div className="mt-3 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="reporter_name">{t("report.name")}</Label>
            <Input id="reporter_name" name="reporter_name" maxLength={80} autoComplete="name" className={fieldClass} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="reporter_phone">{t("report.phone")}</Label>
            <Input
              id="reporter_phone"
              name="reporter_phone"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t("report.phonePlaceholder")}
              aria-invalid={field === "phone"}
              className={fieldClass}
            />
          </div>
        </div>
      </details>

      <input type="hidden" name="response" value="html" />
      <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden>
        <label htmlFor="fax_number">Fax</label>
        <input id="fax_number" name="fax_number" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" className="h-12 w-full text-base" disabled={sending}>
        {sending ? t("report.sending") : t("report.submit")}
      </Button>
    </form>
  );
}

function CategoryGroup({
  legend,
  items,
  category,
  onChange,
}: {
  legend: string;
  items: Category[];
  category: Category;
  onChange: (category: Category) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{legend}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const selected = item === category;
          return (
            <label
              key={item}
              className={cn(
                "flex min-h-11 cursor-pointer items-center rounded-full border px-3 text-sm",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card",
              )}
            >
              <input
                type="radio"
                name="category"
                value={item}
                checked={selected}
                onChange={() => onChange(item)}
                className="sr-only"
              />
              {t(`category.${item}`)}
            </label>
          );
        })}
      </div>
    </div>
  );
}
