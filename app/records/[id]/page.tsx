"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { deleteRecordById, fetchRecordById, type RecordItem } from "@/lib/records";

const styleLabelMap: Record<RecordItem["style"], string> = {
  Onsight: "Onsight 👁 第一次无信息过线",
  Flash: "Flash ⚡ 第一次有信息过线",
  Redpoint: "Redpoint 🎯 多次尝试后过线",
  项目中: "项目中 🔄 还未过线",
};

export default function RecordDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [record, setRecord] = useState<RecordItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await fetchRecordById(params.id);
      if (cancelled) return;
      if (error) {
        setLoadError(error.message);
        setRecord(null);
      } else {
        setRecord(data);
      }
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleDelete = async () => {
    if (!record) return;
    const confirmed = window.confirm("确认删除这条记录吗？删除后无法恢复。");
    if (!confirmed) return;

    setDeleting(true);
    const { error } = await deleteRecordById(record.id);
    setDeleting(false);

    if (error) {
      window.alert(`删除失败：${error.message}`);
      return;
    }

    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A]">
        <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-8 pt-6">
          <header className="mb-6 flex items-center justify-between">
            <Link href="/" className="text-sm font-semibold text-[#888888]">
              返回
            </Link>
            <h1 className="text-lg font-bold">过线详情</h1>
            <span className="w-8" />
          </header>
          <p className="rounded-2xl bg-white p-5 text-sm text-[#888888] shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            加载中…
          </p>
        </main>
      </div>
    );
  }

  if (loadError || !record) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A]">
        <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-8 pt-6">
          <header className="mb-6 flex items-center justify-between">
            <Link href="/" className="text-sm font-semibold text-[#888888]">
              返回
            </Link>
            <h1 className="text-lg font-bold">过线详情</h1>
            <span className="w-8" />
          </header>
          <div className="rounded-2xl bg-white p-5 text-sm text-[#888888] shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            {loadError ? loadError : "未找到该记录，可能已被删除。"}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A]">
      <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-8 pt-6">
        <header className="mb-4 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-[#888888]">
            返回
          </Link>
          <h1 className="text-lg font-bold">过线详情</h1>
          <span className="w-8" />
        </header>

        <section className="mb-4 overflow-hidden rounded-2xl bg-white shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
          {record.videoUrl ? (
            <video
              controls
              playsInline
              src={record.videoUrl}
              className="h-56 w-full bg-black object-cover"
            />
          ) : (
            <div className="flex h-56 items-center justify-center text-sm text-[#888888]">暂无视频</div>
          )}
        </section>

        <section className="mb-4 rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-xl font-extrabold">{record.placeName}</p>
              <p className="mt-1 text-sm text-[#888888]">{record.date}</p>
            </div>
            <span className="rounded-full bg-[#FFE2D7] px-3 py-1 text-sm font-bold text-[#FF6B35]">
              {record.grade}
            </span>
          </div>
          <p className="text-sm text-[#1A1A1A]">{styleLabelMap[record.style]}</p>
        </section>

        {record.techniques.length > 0 ? (
          <section className="mb-4 rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <h2 className="mb-3 text-sm font-semibold">技术要点</h2>
            <div className="flex flex-wrap gap-2">
              {record.techniques.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#F2F2EC] px-3 py-1.5 text-sm font-semibold text-[#666666]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        {record.notes ? (
          <section className="mb-6 rounded-2xl bg-white p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <h2 className="mb-2 text-sm font-semibold">备注</h2>
            <p className="whitespace-pre-wrap text-sm leading-6 text-[#444444]">{record.notes}</p>
          </section>
        ) : null}

        <section className="mt-auto rounded-2xl border border-[#E45D5D] bg-white p-3">
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            className="w-full rounded-xl border border-[#E45D5D] py-2.5 text-sm font-bold text-[#D64545] disabled:opacity-60"
          >
            {deleting ? "删除中…" : "删除这条记录"}
          </button>
        </section>
      </main>
    </div>
  );
}
