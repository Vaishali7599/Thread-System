import React, { useEffect, useMemo, useState } from 'react';
import { api, Post } from './api';
import { PostView } from './components/PostView';

type Screen =
  | { name: 'home' }
  | { name: 'post'; postId: string };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentPostId = useMemo(() => (screen.name === 'post' ? screen.postId : null), [screen]);

  async function refreshPosts() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listPosts();
      setPosts(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshPosts();
  }, []);

  async function createPost(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const content = String(fd.get('content') || '').trim();

    if (!title || !content) return;

    setLoading(true);
    setError(null);
    try {
      const created = await api.createPost({ title, content });
      form.reset();
      setScreen({ name: 'post', postId: created._id });
      await refreshPosts();
    } catch (e: any) {
      setError(e.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  }

  if (currentPostId) {
    return (
      <div className="app">
        <header className="topbar">
          <button className="link" onClick={() => setScreen({ name: 'home' })}>
            ← Back
          </button>
          <div className="spacer" />
          <span className="badge">Thread System</span>
        </header>
        <PostView postId={currentPostId} />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="title">Thread System</h1>
        <span className="subtitle">Posts + nested comments (Reddit-style)</span>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Create a post</h2>
          <form onSubmit={createPost} className="form">
            <label className="label">
              Title
              <input name="title" className="input" placeholder="Post title" maxLength={200} />
            </label>

            <label className="label">
              Content
              <textarea
                name="content"
                className="textarea"
                placeholder="Write your post content..."
                rows={6}
                maxLength={20000}
              />
            </label>

            <button className="button" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Post'}
            </button>

            {error && <p className="error">{error}</p>}
          </form>
        </section>

        <section className="card">
          <div className="row">
            <h2>Recent posts</h2>
            <button className="link" onClick={refreshPosts} disabled={loading}>
              Refresh
            </button>
          </div>

          {loading && posts.length === 0 ? (
            <p className="muted">Loading...</p>
          ) : posts.length === 0 ? (
            <p className="muted">No posts yet. Create one!</p>
          ) : (
            <ul className="list">
              {posts.map((p) => (
                <li key={p._id} className="listItem">
                  <button className="postLink" onClick={() => setScreen({ name: 'post', postId: p._id })}>
                    <div className="postTitle">{p.title}</div>
                    <div className="muted small">
                      {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
