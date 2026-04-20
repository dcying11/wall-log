import { supabase } from "@/lib/supabase";

export type LocationType = "gym" | "outdoor";
export type ClimbStyle = "Onsight" | "Flash" | "Redpoint" | "项目中";

/** 与 Supabase `records` 表行对应的结构 */
export type RecordRow = {
  id: string;
  created_at: string;
  location_type: LocationType;
  location_name: string;
  grade: string;
  style: ClimbStyle;
  video_url: string | null;
  tags: string[] | null;
  notes: string | null;
  date: string;
};

/** 页面使用的记录形状 */
export type RecordItem = {
  id: string;
  locationType: LocationType;
  placeName: string;
  grade: string;
  style: ClimbStyle;
  date: string;
  techniques: string[];
  notes?: string;
  videoUrl: string | null;
};

function parseTags(tags: unknown): string[] {
  if (Array.isArray(tags)) return tags.filter((t): t is string => typeof t === "string");
  return [];
}

export function rowToItem(row: RecordRow): RecordItem {
  return {
    id: row.id,
    locationType: row.location_type,
    placeName: row.location_name,
    grade: row.grade,
    style: row.style,
    date: row.date,
    techniques: parseTags(row.tags),
    notes: row.notes ?? undefined,
    videoUrl: row.video_url,
  };
}

export async function fetchRecords(): Promise<{ data: RecordItem[]; error: Error | null }> {
  const { data, error } = await supabase
    .from("records")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    return { data: [], error: new Error(error.message) };
  }
  const rows = (data ?? []) as RecordRow[];
  return { data: rows.map(rowToItem), error: null };
}

export async function insertRecord(payload: {
  location_type: LocationType;
  location_name: string;
  grade: string;
  style: ClimbStyle;
  video_url: string | null;
  tags: string[];
  notes: string | null;
  date: string;
}): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("records").insert(payload);
  if (error) return { error: new Error(error.message) };
  return { error: null };
}

export async function fetchRecordById(
  id: string,
): Promise<{ data: RecordItem | null; error: Error | null }> {
  const { data, error } = await supabase.from("records").select("*").eq("id", id).maybeSingle();

  if (error) {
    return { data: null, error: new Error(error.message) };
  }
  if (!data) {
    return { data: null, error: null };
  }
  return { data: rowToItem(data as RecordRow), error: null };
}

export async function deleteRecordById(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("records").delete().eq("id", id);
  if (error) return { error: new Error(error.message) };
  return { error: null };
}
