import React, { useEffect, useMemo, useState } from 'react';
import { api, CommentNode, Post } from '../api';
import { CommentTree } from './CommentTree';
import { CommentComposer } from './CommentComposer';

export function PostView({ postId }: { postId: string }) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommentNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const commentCount = useMemo(() => {
    const count = (nodes: CommentNode[]): number =>
      nodes.reduce((acc, n) => acc + 1 + count(n.replies), 0);
    return count(comments);
  }, [comments]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [p, c] = await Promise.all([api.getPost(postId), api.listComments(postId)]);
      setPost(p);
      setComments(c);
    } catch (e: any) {
      setError(e.message || 'Failed to load post');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  async function addComment(text: string, parentCommentId?: string | null) {
    await api.addComment(postId, { text, parentCommentId: parentCommentId ?? null });
    await load();
  }

  if (loading && !post) return <p className="muted">Loading…</p>;
  if (error) return <p className="error">{error}</p>;
  if (!post) return <p className="muted">Post not found.</p>;

  return (
    <div className="postPage">
      <article className="card">
        <h1 className="postH1">{post.title}</h1>
        <div className="muted small">{new Date(post.createdAt).toLocaleString()}</div>
        <p className="postBody">{post.content}</p>
      </article>

      <section className="card">
        <div className="row">
          <h2>Comments</h2>
          <span className="badge">{commentCount}</span>
        </div>

        <CommentComposer onSubmit={addComment} />

        <div className="divider" />

        {comments.length === 0 ? (
          <p className="muted">Be the first to comment.</p>
        ) : (
          <CommentTree comments={comments} onReply={addComment} />
        )}
      </section>
    </div>
  );
}
