// src/components/CommentModal.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ImageIcon, AtSign, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type CommentAction = "add" | "reply" | "edit";

interface CommentModalProps {
  action: CommentAction;
  initialText?: string;
  initialImagePreview?: string | null;
  onClose: () => void;
  onSave: (text: string, file?: File | null) => void;
  placeholderAuthor?: string;
}

export default function CommentModal({
  action,
  initialText = "",
  initialImagePreview = null,
  onClose,
  onSave,
  placeholderAuthor,
}: CommentModalProps): React.ReactElement | null {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState(initialText);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initialImagePreview);

  useEffect(() => {
    setCommentText(initialText);
  }, [initialText]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);

    if (selected) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
    } else {
      setPreview(null);
    }
  };

  const handleSave = () => {
    if (!commentText.trim() && !file) return;
    onSave(commentText, file);
    setCommentText("");
    setFile(null);
    setPreview(null);
    onClose();
  };

  const getTitle = () => {
    switch (action) {
      case "add":
        return "Dodaj komentarz";
      case "reply":
        return `Odpowiedz na komentarz ${placeholderAuthor ? placeholderAuthor : ""}`;
      case "edit":
        return "Edytuj komentarz";
      default:
        return "Komentarz";
    }
  };

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-xl mx-auto p-4 sm:p-5 relative text-center">
          <h2 className="text-lg font-semibold mb-2">
            Musisz być zalogowany, aby komentować
          </h2>
          <Link
            to="/login"
            className="bg-blue-600 text-white rounded-xl py-2 px-4 font-semibold inline-block"
          >
            Zaloguj się
          </Link>
          <button
            onClick={onClose}
            className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full"
            aria-label="Zamknij"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          className="bg-white rounded-2xl shadow-lg w-full max-w-xl mx-auto p-4 sm:p-5 relative"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
        >
          {/* Nagłówek */}
          <div className="flex justify-between items-center border-b pb-2 mb-3">
            <h2 className="text-lg font-semibold">{getTitle()}</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full"
              aria-label="Zamknij"
            >
              <X size={20} />
            </button>
          </div>

          {/* Tekst */}
          <div className="flex items-start gap-3">
            <img
              src={user?.avatar ?? "https://i.pravatar.cc/150"}
              alt={user?.username}
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
            />
            <textarea
              className="flex-1 text-sm sm:text-base p-2 resize-none focus:outline-none"
              placeholder="Napisz komentarz..."
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>

          {/* Podgląd zdjęcia */}
          {preview && (
            <div className="relative mt-2">
              <img
                src={preview}
                alt="preview"
                className="w-full rounded-lg object-cover max-h-[70vh]"
              />
              <button
                onClick={() => {
                  setPreview(null);
                  setFile(null);
                }}
                className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full"
                aria-label="Usuń zdjęcie"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Dolne akcje */}
          <div className="mt-4 border rounded-xl p-2 flex justify-between items-center">
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100">
                <ImageIcon size={20} className="text-green-600" />
                <span className="text-sm">Zdjęcie</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100">
                <AtSign size={20} className="text-blue-600" />
                <span className="text-sm">Oznacz osoby</span>
              </button>
            </div>
            <button
              onClick={handleSave}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full disabled:opacity-60 transition-colors"
              disabled={!commentText.trim() && !file}
              aria-label="Opublikuj komentarz"
            >
              <Send size={20} />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
