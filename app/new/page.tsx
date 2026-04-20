"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";

import { insertRecord, type ClimbStyle, type LocationType } from "@/lib/records";
import { uploadVideoToStorage } from "@/lib/storage";

const grades = ["V0", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8+"];
const techniques = ["侧身", "heel hook", "toe hook", "动态", "静态发力", "旗帜步", "倒挂"];
const styles: { value: ClimbStyle; title: string; desc: string }[] = [
  { value: "Onsight", title: "Onsight 👁", desc: "第一次无信息过线" },
  { value: "Flash", title: "Flash ⚡", desc: "第一次有信息过线" },
  { value: "Redpoint", title: "Redpoint 🎯", desc: "多次尝试后过线" },
  { value: "项目中", title: "项目中 🔄", desc: "还未过线" },
];

export default function NewRecordPage() {
  const router = useRouter();
  const [locationType, setLocationType] = useState<LocationType>("gym");
  const [placeName, setPlaceName] = useState("");
  const [grade, setGrade] = useState("V0");
  const [style, setStyle] = useState<ClimbStyle>("Flash");
  const [selectedTechniques, setSelectedTechniques] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  /** 上传成功后的公开 URL，用于预览与写入 records.video_url */
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const uploadSeq = useRef(0);

  const placePlaceholder = useMemo(
    () => (locationType === "gym" ? "如「岩脉馆·望京店」" : "如「太湖石·南京」"),
    [locationType],
  );

  const toggleTechnique = (tag: string) => {
    setSelectedTechniques((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const seq = ++uploadSeq.current;
    setUploadError(null);
    setUploadedVideoUrl(null);
    setUploading(true);

    void (async () => {
      const { publicUrl, error } = await uploadVideoToStorage(file);
      if (seq !== uploadSeq.current) return;
      setUploading(false);
      if (error || !publicUrl) {
        setUploadError(error?.message ?? "上传失败");
        return;
      }
      setUploadedVideoUrl(publicUrl);
    })();
  };

  const handleSave = async () => {
    if (!placeName.trim()) {
      window.alert("请填写地点名称");
      return;
    }

    if (uploading) {
      window.alert("视频正在上传，请稍候");
      return;
    }

    setSaving(true);
    const { error } = await insertRecord({
      location_type: locationType,
      location_name: placeName.trim(),
      grade,
      style,
      video_url: uploadedVideoUrl,
      tags: selectedTechniques,
      notes: notes.trim() || null,
      date: new Date().toISOString().slice(0, 10),
    });
    setSaving(false);

    if (error) {
      window.alert(`保存失败：${error.message}`);
      return;
    }

    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A]">
      <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-8 pt-6">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight text-[#FF6B35]">新建记录</h1>
          <Link href="/" className="text-sm font-semibold text-[#888888]">
            返回
          </Link>
        </header>

        <div className="flex flex-col gap-4">
          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <p className="mb-3 text-sm font-semibold">地点类型</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLocationType("gym")}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  locationType === "gym"
                    ? "bg-[#FF6B35] text-white"
                    : "bg-[#F8F8F5] text-[#1A1A1A]"
                }`}
              >
                🏟 岩馆（室内）
              </button>
              <button
                type="button"
                onClick={() => setLocationType("outdoor")}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  locationType === "outdoor"
                    ? "bg-[#FF6B35] text-white"
                    : "bg-[#F8F8F5] text-[#1A1A1A]"
                }`}
              >
                🪨 野攀（室外）
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <label htmlFor="placeName" className="mb-2 block text-sm font-semibold">
              地点名称
            </label>
            <input
              id="placeName"
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder={placePlaceholder}
              className="w-full rounded-xl border border-[#E8E8E2] bg-white px-3 py-2 text-sm outline-none ring-[#FF6B35] placeholder:text-[#B0B0B0] focus:ring-2"
            />
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <label htmlFor="grade" className="mb-2 block text-sm font-semibold">
              路线级别
            </label>
            <select
              id="grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full rounded-xl border border-[#E8E8E2] bg-white px-3 py-2 text-sm outline-none ring-[#FF6B35] focus:ring-2"
            >
              {grades.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <p className="mb-3 text-sm font-semibold">完成方式</p>
            <div className="grid grid-cols-1 gap-2">
              {styles.map((item) => {
                const selected = style === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStyle(item.value)}
                    className={`rounded-xl border px-3 py-3 text-left transition ${
                      selected
                        ? "border-[#FF6B35] bg-[#FFF3EE]"
                        : "border-[#EFEFEA] bg-[#FCFCFA]"
                    }`}
                  >
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-[#888888]">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <label htmlFor="video" className="mb-2 block text-sm font-semibold">
              视频上传
            </label>
            <input
              id="video"
              type="file"
              accept="video/*"
              disabled={uploading}
              onChange={handleVideoChange}
              className="w-full text-sm text-[#888888] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFE2D7] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#FF6B35] disabled:opacity-50"
            />
            {uploading ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-[#888888]">
                <span
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#FF6B35] border-t-transparent"
                  aria-hidden
                />
                正在上传视频…
              </p>
            ) : null}
            {uploadError ? (
              <p className="mt-3 rounded-xl border border-[#FFD4C4] bg-[#FFF5F2] px-3 py-2 text-sm text-[#C44]">
                {uploadError}
              </p>
            ) : null}
            {uploadedVideoUrl && !uploading ? (
              <div className="mt-3 overflow-hidden rounded-xl bg-black/5">
                <video
                  controls
                  playsInline
                  src={uploadedVideoUrl}
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <p className="mb-3 text-sm font-semibold">技术标签</p>
            <div className="flex flex-wrap gap-2">
              {techniques.map((tag) => {
                const selected = selectedTechniques.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTechnique(tag)}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                      selected
                        ? "bg-[#FF6B35] text-white"
                        : "bg-[#F2F2EC] text-[#666666]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <label htmlFor="notes" className="mb-2 block text-sm font-semibold">
              备注（选填）
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="记录体感、动作细节、下一次尝试策略..."
              className="w-full resize-none rounded-xl border border-[#E8E8E2] bg-white px-3 py-2 text-sm outline-none ring-[#FF6B35] placeholder:text-[#B0B0B0] focus:ring-2"
            />
          </section>
        </div>

        <button
          type="button"
          disabled={saving || uploading}
          onClick={() => void handleSave()}
          className="mt-6 w-full rounded-2xl bg-[#FF6B35] py-3 text-base font-bold text-white shadow-[0_10px_24px_rgba(255,107,53,0.35)] disabled:opacity-60"
        >
          {uploading ? "视频上传中…" : saving ? "保存中…" : "保存记录"}
        </button>
      </main>
    </div>
  );
}
