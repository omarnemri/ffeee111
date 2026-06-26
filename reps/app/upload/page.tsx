"use client";

import { useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import toast from "react-hot-toast";
import { Upload, X, Film, ImageIcon, Tag, AlertCircle, CheckCircle, Loader } from "lucide-react";

const inputCls = "w-full px-3 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-white/10 text-sm transition-all";
const labelCls = "block text-[11px] font-medium text-zinc-500 mb-1.5 uppercase tracking-wide";

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const videoRef = useRef<HTMLInputElement>(null);
  const thumbnailRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState({ title: "", description: "", category: "", tags: "", visibility: "PUBLIC", allowComments: true, allowSharing: true });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) { toast.error("Video must be under 500MB"); return; }
    setVideoFile(file);
    if (!form.title) setForm((f) => ({ ...f, title: file.name.replace(/\.[^.]+$/, "") }));
  }

  function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Thumbnail must be under 5MB"); return; }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  }

  async function uploadFile(file: File, type: "video" | "image"): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", type);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({ error: `Server error (${res.status})` }));
    if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
    return data.url;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) { toast.error("Please select a video to upload"); return; }
    if (!form.title.trim()) { toast.error("Please enter a title"); return; }
    setUploading(true);
    setUploadProgress(10);
    try {
      const videoUrl = await uploadFile(videoFile, "video");
      setUploadProgress(60);
      let thumbnailUrl = "";
      if (thumbnailFile) thumbnailUrl = await uploadFile(thumbnailFile, "image");
      setUploadProgress(80);
      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title.trim(), description: form.description.trim(), category: form.category || null, tags, visibility: form.visibility, allowComments: form.allowComments, allowSharing: form.allowSharing, videoUrl, thumbnailUrl: thumbnailUrl || null }),
      });
      setUploadProgress(100);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Video published!");
      router.push(`/watch/${data.video.id}`);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
      setUploadProgress(0);
    } finally { setUploading(false); }
  }

  if (!user) {
    return <AppLayout><div className="text-center py-24"><h2 className="text-lg font-semibold text-zinc-100 mb-2 tracking-tight">Sign in to upload</h2></div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-tight">Upload Video</h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">Publish your content to the platform</p>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-lg p-3 sm:p-4 mb-5 sm:mb-6 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-zinc-300 mb-0.5">AI Content Moderation</p>
            <p className="text-zinc-500 leading-relaxed">All videos are automatically scanned for policy violations before publishing.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          {/* Video drop zone */}
          <div
            onClick={() => videoRef.current?.click()}
            className={`relative border border-dashed rounded-lg p-6 sm:p-8 text-center cursor-pointer transition-all ${
              videoFile ? "border-zinc-600 bg-zinc-900/50" : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50"
            }`}
          >
            <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />
            {videoFile ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-8 h-8 rounded-md bg-zinc-800 flex items-center justify-center shrink-0">
                  <Film className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="text-left min-w-0">
                  <p className="font-semibold text-zinc-200 text-sm truncate">{videoFile.name}</p>
                  <p className="text-xs text-zinc-500">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setVideoFile(null); }} className="ml-auto p-1.5 text-zinc-600 hover:text-red-400 transition-colors shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5 text-zinc-600" />
                </div>
                <p className="font-semibold text-zinc-400 text-sm">Tap to select a video</p>
                <p className="text-xs text-zinc-600 mt-1">MP4, WebM, MOV · max 500 MB</p>
              </div>
            )}
          </div>

          {/* Form fields — single column on mobile, 2 cols on md+ */}
          <div className="space-y-4 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Title <span className="text-zinc-500">*</span></label>
                <input type="text" value={form.title} onChange={update("title")} placeholder="Give your video a title" required maxLength={100} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea value={form.description} onChange={update("description")} placeholder="Describe your video..." rows={4} maxLength={5000} className={inputCls + " resize-none"} />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select value={form.category} onChange={update("category")} className={inputCls + " bg-zinc-950"}>
                  <option value="">Select a category</option>
                  {VIDEO_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls + " flex items-center gap-1.5"}><Tag className="w-3 h-3" /> Tags</label>
                <input type="text" value={form.tags} onChange={update("tags")} placeholder="gaming, tutorial, tech (comma separated)" className={inputCls} />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelCls}>Thumbnail</label>
                <div onClick={() => thumbnailRef.current?.click()} className="relative aspect-video rounded-lg border border-dashed border-zinc-800 hover:border-zinc-700 overflow-hidden cursor-pointer transition-all hover:bg-zinc-900/50">
                  <input ref={thumbnailRef} type="file" accept="image/*" className="hidden" onChange={handleThumbnailChange} />
                  {thumbnailPreview ? (
                    <>
                      <img src={thumbnailPreview} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={(e) => { e.stopPropagation(); setThumbnailFile(null); setThumbnailPreview(""); }} className="absolute top-2 right-2 p-1 bg-black/70 rounded-md text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <ImageIcon className="w-6 h-6 text-zinc-600" />
                      <p className="text-xs text-zinc-600">Upload thumbnail</p>
                      <p className="text-[11px] text-zinc-700">JPG, PNG, WebP · max 5 MB</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className={labelCls}>Visibility</label>
                <div className="grid grid-cols-3 gap-2">
                  {["PUBLIC", "UNLISTED", "PRIVATE"].map((v) => (
                    <button key={v} type="button" onClick={() => setForm((f) => ({ ...f, visibility: v }))}
                      className={`py-2 px-2 rounded-md text-xs font-medium tracking-wide transition-all border ${
                        form.visibility === v
                          ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]"
                          : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                      }`}>
                      {v.charAt(0) + v.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {[{ field: "allowComments", label: "Allow comments" }, { field: "allowSharing", label: "Allow sharing" }].map(({ field, label }) => (
                  <label key={field} className="flex items-center gap-3 cursor-pointer py-1">
                    <input type="checkbox" checked={form[field as keyof typeof form] as boolean} onChange={update(field)} className="w-4 h-4 rounded" />
                    <span className="text-sm text-zinc-400">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="flex items-center gap-2"><Loader className="w-3.5 h-3.5 animate-spin" /> Uploading & processing...</span>
                <span className="text-zinc-400 font-medium">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1">
                <div className="bg-[var(--primary)] h-1 rounded-full transition-all duration-500" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <button type="submit" disabled={uploading || !videoFile} className="w-full py-3 rounded-md font-semibold text-sm tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
            {uploading ? <><Loader className="w-4 h-4 animate-spin" /> Uploading...</> : <><CheckCircle className="w-4 h-4" /> Publish Video</>}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
