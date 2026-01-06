import React, { useState } from 'react';

export function CommentComposer({
  onSubmit,
  replyingTo,
  onCancelReply,
}: {
  onSubmit: (text: string) => Promise<void> | void;
  replyingTo?: { id: string; preview: string } | null;
  onCancelReply?: () => void;
}) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;

    setBusy(true);
    setError(null);
    try {
      await onSubmit(clean);
      setText('');
    } catch (e: any) {
      setError(e.message || 'Failed to submit');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="commentForm">
      {replyingTo ? (
        <div className="replyBanner">
          <span className="muted small">
            Replying to <strong>“{replyingTo.preview}”</strong>
          </span>
          <button type="button" className="link" onClick={onCancelReply}>
            Cancel
          </button>
        </div>
      ) : null}

      <textarea
        className="textarea"
        placeholder={replyingTo ? 'Write a reply…' : 'Add a comment…'}
        rows={3}
        maxLength={10000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="row">
        <button className="button" type="submit" disabled={busy}>
          {busy ? 'Posting…' : replyingTo ? 'Reply' : 'Comment'}
        </button>
        {error && <span className="error small">{error}</span>}
      </div>
    </form>
  );
}
