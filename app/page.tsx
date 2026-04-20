"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { fetchRecords, type RecordItem } from "@/lib/records";

const GRADE_ORDER = ["V0", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8+"];

function getHighestGrade(records: RecordItem[]) {
  if (records.length === 0) return "-";
  const max = Math.max(
    ...records.map((item) => {
      const idx = GRADE_ORDER.indexOf(item.grade);
      return idx === -1 ? 0 : idx;
    }),
  );
  return GRADE_ORDER[max] ?? "-";
}

export default function Home() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    setLoadError(null);
    const { data, error } = await fetchRecords();
    if (error) {
      setLoadError(error.message);
      setRecords([]);
    } else {
      setRecords(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadRecords();
    window.addEventListener("focus", loadRecords);
    window.addEventListener("pageshow", loadRecords);
    return () => {
      window.removeEventListener("focus", loadRecords);
      window.removeEventListener("pageshow", loadRecords);
    };
  }, [loadRecords]);

  const monthlyTops = useMemo(
    () => records.filter((item) => item.style !== "项目中").length,
    [records],
  );
  const highestGrade = useMemo(() => getHighestGrade(records), [records]);

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A]">
      <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col px-4 pb-24 pt-6">
        <header className="mb-6">
          <h1 className="text-3xl font-black tracking-tight text-[#FF6B35]">墙人</h1>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3">
          <article className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <p className="text-xs text-[#888888]">本月过线数</p>
            <p className="mt-2 text-3xl font-extrabold text-[#FF6B35]">{monthlyTops}</p>
          </article>
          <article className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <p className="text-xs text-[#888888]">最高级别</p>
            <p className="mt-2 text-3xl font-extrabold text-[#FF6B35]">{highestGrade}</p>
          </article>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-wide text-[#888888]">记录列表</h2>
          {loading ? (
            <p className="rounded-2xl bg-white p-5 text-sm text-[#888888] shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
              加载中…
            </p>
          ) : null}
          {loadError ? (
            <p className="rounded-2xl border border-[#FFD4C4] bg-[#FFF5F2] p-4 text-sm text-[#C44]">
              {loadError}
            </p>
          ) : null}
          {!loading && !loadError && records.length === 0 ? (
            <p className="rounded-2xl bg-white p-5 text-sm text-[#888888] shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
              暂无记录，点击右下角 + 添加一条吧。
            </p>
          ) : null}
          {records.map((record) => (
            <Link
              key={record.id}
              href={`/records/${record.id}`}
              className="block rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_6px_16px_rgba(0,0,0,0.06)] transition hover:-translate-y-0.5"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <p className="text-base font-semibold">{record.placeName}</p>
                <span className="rounded-full bg-[#FFE2D7] px-2.5 py-0.5 text-sm font-bold text-[#FF6B35]">
                  {record.grade}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#888888]">
                <span>{record.style}</span>
                <span>{record.date}</span>
              </div>
            </Link>
          ))}
        </section>
      </main>

      <div className="pointer-events-none fixed bottom-6 left-1/2 w-full max-w-[430px] -translate-x-1/2 px-4">
        <Link
          href="/new"
          aria-label="新增记录"
          className="pointer-events-auto ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B35] text-3xl font-light text-white shadow-[0_10px_24px_rgba(255,107,53,0.4)]"
        >
          +
        </Link>
      </div>
    </div>
  );
}
