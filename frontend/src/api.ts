const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export type Post = {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
};

export type CommentNode = {
  _id: string;
  postId: string;
  text: string;
  parentCommentId: string | null;
  createdAt: string;
  replies: CommentNode[];
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  listPosts: () => request<Post[]>('/posts'),
  createPost: (payload: { title: string; content: string }) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify(payload) }),

  getPost: (id: string) => request<Post>(`/posts/${id}`),

  listComments: (postId: string) => request<CommentNode[]>(`/posts/${postId}/comments`),
  addComment: (postId: string, payload: { text: string; parentCommentId?: string | null }) =>
    request(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(payload) }),
};
