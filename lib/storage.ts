import { supabase } from "@/lib/supabase";

const BUCKET = "videos";

/**
 * 上传到 `videos` bucket，路径为 `${Date.now()}-${原文件名}`。
 * bucket 需为 public，上传后返回可公开访问的 URL。
 */
export async function uploadVideoToStorage(
  file: File,
): Promise<{ publicUrl: string | null; error: Error | null }> {
  const path = `${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type || "video/mp4",
    upsert: false,
  });

  if (uploadError) {
    return { publicUrl: null, error: new Error(uploadError.message) };
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { publicUrl: data.publicUrl, error: null };
}
