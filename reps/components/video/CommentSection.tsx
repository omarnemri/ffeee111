"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo } from "@/lib/utils";
import { ThumbsUp, ThumbsDown, ChevronDown, MessageSquare, CornerDownRight } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  isPinned: boolean;
  author: { id: string; username: string; displayName: string; avatar?: string | null; isVerified: boolean };
  replies?: Comment[];
  _count: { likes: number; replies: number };
}

function Avatar({ user, size = "sm" }: { user: { avatar?: string | null; displayName: string }; size?: "xs" | "sm" | "md" }) {
  const sz = { xs: "w-6 h-6 text-[9px]", sm: "w-8 h-8 text-xs", md: "w-9 h-9 text-sm" }[size];
  return (
    <div className={`${sz} rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 font-semibold overflow-hidden shrink-0 ring-1 ring-zinc-600`}>
      {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(user.displayName)}
    </div>
  );
}

export function CommentSection({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [page, setPage] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadComments(); }, [videoId]);

  async function loadComments(p = 1) {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}/comments?page=${p}`);
      const data = await res.json();
      if (p === 1) setComments(data.comments || []);
      else setComments((prev) => [...prev, ...(data.comments || [])]);
      setTotal(data.pagination?.total || 0);
      setPage(p);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setComments((prev) => [data.comment, ...prev]);
        setTotal((t) => t + 1);
        setNewComment("");
        setFocused(false);
      }
    } finally { setSubmitting(false); }
  }

  return (
    <div className="mt-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-4 h-4 text-zinc-500" />
        <h3 className="text-sm font-semibold text-zinc-100 tracking-tight">
          {total} Comment{total !== 1 ? "s" : ""}
        </h3>
      </div>

      {/* Comment input */}
      {user ? (
        <form onSubmit={submitComment} className="flex gap-3 mb-8">
          <Avatar user={user} size="sm" />
          <div className="flex-1">
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onFocus={() => setFocused(true)}
                placeholder="Add a comment..."
                className="w-full bg-transparent border-b border-zinc-700 focus:border-zinc-400 outline-none text-sm text-zinc-100 placeholder-zinc-600 pb-2 transition-colors duration-200"
                maxLength={2000}
              />
            </div>
            {(focused || newComment) && (
              <div className="flex items-center justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => { setNewComment(""); setFocused(false); }}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                >
                  {submitting ? "Posting..." : "Comment"}
                </button>
              </div>
            )}
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl text-center">
          <p className="text-zinc-500 text-sm">
            <Link href="/login" className="text-zinc-200 hover:text-white font-semibold transition-colors underline underline-offset-2">Sign in</Link>{" "}
            to join the conversation
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} videoId={videoId} />
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <div className="w-5 h-5 border-2 border-zinc-800 border-t-zinc-400 rounded-full animate-spin" />
        </div>
      )}

      {!loading && comments.length < total && (
        <button
          onClick={() => loadComments(page + 1)}
          className="w-full mt-6 py-2.5 text-xs text-zinc-500 hover:text-zinc-200 font-semibold flex items-center justify-center gap-2 transition-colors rounded-full border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900"
        >
          <ChevronDown className="w-3.5 h-3.5" /> Show more comments
        </button>
      )}
    </div>
  );
}

function CommentItem({ comment, videoId, depth = 0 }: { comment: Comment; videoId: string; depth?: number }) {
  const { user } = useAuth();
  const [showReplies, setShowReplies] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment._count?.likes ?? 0);

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim() || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText.trim(), parentId: comment.id }),
      });
      if (res.ok) { setReplyText(""); setReplying(false); }
    } finally { setSubmitting(false); }
  }

  return (
    <div className={`flex gap-3 ${depth > 0 ? "ml-10 mt-3" : ""}`}>
      <Link href={`/channel/${comment.author.username}`} className="shrink-0 mt-0.5">
        <Avatar user={comment.author} size={depth > 0 ? "xs" : "sm"} />
      </Link>
      <div className="flex-1 min-w-0">
        {/* Author + meta */}
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <Link href={`/channel/${comment.author.username}`} className="text-xs font-semibold text-zinc-200 hover:text-white transition-colors">
            {comment.author.displayName}
          </Link>
          {comment.isPinned && (
            <span className="text-[10px] text-zinc-500 font-medium tracking-wide border border-zinc-800 px-1.5 py-px rounded-full">Pinned</span>
          )}
          <span className="text-[11px] text-zinc-600">{timeAgo(comment.createdAt)}</span>
        </div>

        {/* Body */}
        <p className="text-sm text-zinc-400 leading-relaxed">{comment.content}</p>

        {/* Action row */}
        <div className="flex items-center gap-1 mt-2">
          <button
            onClick={() => { setLiked(!liked); setLikeCount((c) => liked ? Math.max(0, c - 1) : c + 1); }}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-colors hover:bg-zinc-800 ${liked ? "text-zinc-100" : "text-zinc-600 hover:text-zinc-300"}`}
          >
            <ThumbsUp className={`w-3 h-3 ${liked ? "fill-zinc-100" : ""}`} />
            {likeCount > 0 && likeCount}
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 transition-colors">
            <ThumbsDown className="w-3 h-3" />
          </button>
          {user && depth === 0 && (
            <button
              onClick={() => setReplying(!replying)}
              className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors ml-1"
            >
              Reply
            </button>
          )}
        </div>

        {/* Reply input */}
        {replying && user && (
          <form onSubmit={submitReply} className="flex gap-2.5 mt-3">
            <Avatar user={user} size="xs" />
            <div className="flex-1">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.author.displayName}...`}
                autoFocus
                className="w-full bg-transparent border-b border-zinc-700 focus:border-zinc-400 outline-none text-xs text-zinc-100 placeholder-zinc-600 pb-1.5 transition-colors"
                maxLength={2000}
              />
              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => { setReplying(false); setReplyText(""); }}
                  className="px-3 py-1 rounded-full text-xs font-semibold text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!replyText.trim() || submitting}
                  className="px-3 py-1 rounded-full text-xs font-semibold disabled:opacity-40 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-colors"
                >
                  Reply
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Replies toggle */}
        {comment._count.replies > 0 && depth === 0 && (
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="flex items-center gap-1.5 mt-3 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <CornerDownRight className="w-3 h-3" />
            {showReplies ? "Hide" : `${comment._count.replies} ${comment._count.replies === 1 ? "reply" : "replies"}`}
          </button>
        )}

        {/* Nested replies */}
        {showReplies && comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} videoId={videoId} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
