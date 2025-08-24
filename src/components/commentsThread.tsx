// src/components/CommentsThread.tsx
import React, { useMemo, useState } from "react";
import { Smile, ImageIcon, Send, Camera, Paperclip, Trash2, Pencil, ThumbsUp } from "lucide-react";
import { type Comment } from "./post";
import { useAuth } from "../context/AuthContext";
import api from "../api";


type CommentItemProps = {
  comment: Comment;
  onEdit: (commentId: string, text: string, initialImage: string | null) => void;
  onReply: (commentId: string, authorName: string) => void;
};


const AVATARS = [
  "https://i.pravatar.cc/100?img=3",
  "https://i.pravatar.cc/100?img=11",
  "https://i.pravatar.cc/100?img=5",
  "https://i.pravatar.cc/100?img=8",
  "https://i.pravatar.cc/100?img=15",
];

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m";
  return Math.floor(seconds) + "s";
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, onEdit, onReply }) => {
  const { user } = useAuth();
  const isAuthor = user?.id === comment.author.id;
  const showActions = user && isAuthor;
  const [showReplies, setShowReplies] = useState(false);
  
  return (
    <div className="flex gap-3">
      <img
        src={comment.author.avatar ?? "https://i.pravatar.cc/100"}
        alt={comment.author.displayName ?? comment.author.username}
        className="h-9 w-9 rounded-full object-cover flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="bg-gray-100 rounded-xl p-2 pb-1.5 min-w-0 break-words">
          <p className="font-semibold text-sm truncate">
            {comment.author.displayName ?? comment.author.username}
            {comment.parentAuthor && <span className="font-normal text-gray-500">{" "}{`odpowiada ${comment.parentAuthor}`}</span>}
          </p>
          <p className="text-sm mt-0.5">{comment.text}</p>
        </div>
        {comment.attachments && comment.attachments.length > 0 && (
          <div className="mt-2">
            <img src={comment.attachments[0]} alt="comment attachment" className="w-full rounded-lg max-h-[50vh] object-cover" />
          </div>
        )}
        <div className="flex items-center gap-2 mt-1">
            <button className="text-xs text-gray-500 font-semibold hover:underline">
              {comment.likes > 0 ? `${comment.likes} ` : ''}
              {comment.likes === 1 ? 'Lubię to' : 'Polubienia'}
            </button>
            <button
                onClick={() => onReply(comment.id, comment.author.displayName ?? comment.author.username ?? '')}
                className="text-xs text-gray-500 font-semibold hover:underline"
            >
                Odpowiedz
            </button>
            {showActions && (
                <>
                    <button
                        onClick={() => onEdit(comment.id, comment.text, comment.image)}
                        className="text-xs text-gray-500 font-semibold hover:underline"
                    >
                        Edytuj
                    </button>
                    {/* Tutaj można by dodać przycisk do usuwania */}
                </>
            )}
            <span className="text-xs text-gray-400">· {timeAgo(new Date(comment.createdAt))}</span>
        </div>
        
        {/* Renderowanie odpowiedzi */}
        {comment.replies.length > 0 && (
            <div className="mt-2 space-y-4">
                <button
                    onClick={() => setShowReplies(!showReplies)}
                    className="text-xs text-blue-600 hover:underline"
                >
                    {showReplies ? "Ukryj odpowiedzi" : `Pokaż ${(comment.replies || []).length} odpowiedzi`}
                </button>
                {showReplies && comment.replies.map(reply => (
                    <CommentItem
                        key={reply.id}
                        comment={{ ...reply, parentAuthor: comment.author.displayName ?? comment.author.username }}
                        onEdit={onEdit}
                        onReply={onReply}
                    />
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

type CommentsThreadProps = {
  initialComments: Comment[];
  onReply: (commentId: string, authorName: string) => void;
  onEdit: (commentId: string, initialText: string, initialImage: string | null) => void;
};

const CommentsThread: React.FC<CommentsThreadProps> = ({ initialComments, onReply, onEdit }) => {
  const [comments, setComments] = useState<Comment[]>(initialComments);

  // Aktualizacja komentarzy, jeśli initialComments się zmieni
  React.useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

  return (
    <div className="h-full w-full">
      <div className="space-y-5">
        {comments.map((c) => (
          <CommentItem
            key={c.id}
            comment={c}
            onEdit={onEdit}
            onReply={onReply}
          />
        ))}
      </div>
    </div>
  );
};

export default CommentsThread;