import React, { useMemo, useState } from 'react';
import { CommentNode } from '../api';
import { CommentComposer } from './CommentComposer';

export function CommentTree({
  comments,
  onReply,
}: {
  comments: CommentNode[];
  onReply: (text: string, parentCommentId: string | null) => Promise<void> | void;
}) {
  const [replyTo, setReplyTo] = useState<{ id: string; preview: string } | null>(null);

  const preview = (text: string) => {
    const clean = text.trim().replace(/\s+/g, ' ');
    return clean.length > 50 ? `${clean.slice(0, 50)}…` : clean;
  };

  const onSubmitReply = async (text: string) => {
    if (!replyTo) return;
    await onReply(text, replyTo.id);
    setReplyTo(null);
  };

  return (
    <div className="commentTree">
      {replyTo ? (
        <div className="replyBox">
          <CommentComposer replyingTo={replyTo} onCancelReply={() => setReplyTo(null)} onSubmit={onSubmitReply} />
        </div>
      ) : null}

      <ul className="commentList">
        {comments.map((c) => (
          <CommentItem key={c._id} node={c} depth={0} onStartReply={(id, text) => setReplyTo({ id, preview: preview(text) })} />
        ))}
      </ul>
    </div>
  );
}

function CommentItem({
  node,
  depth,
  onStartReply,
}: {
  node: CommentNode;
  depth: number;
  onStartReply: (id: string, text: string) => void;
}) {
  const indent = Math.min(depth, 8) * 16; // cap indentation

  return (
    <li className="commentItem" style={{ marginLeft: indent }}>
      <div className="commentCard">
        <div className="row">
          <span className="muted small">{new Date(node.createdAt).toLocaleString()}</span>
          <button className="link" onClick={() => onStartReply(node._id, node.text)}>
            Reply
          </button>
        </div>
        <p className="commentText">{node.text}</p>
      </div>

      {node.replies.length > 0 ? (
        <ul className="commentList">
          {node.replies.map((r) => (
            <CommentItem key={r._id} node={r} depth={depth + 1} onStartReply={onStartReply} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
