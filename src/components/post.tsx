import React, { useEffect, useRef, useState } from "react";
import { Link } from 'react-router-dom';
import men from "../assets/men.jpg";
import women from "../assets/women.jpg";
import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import {
    MessageCircle,
    Share2,
    MoreHorizontal,
    ImageIcon,
    X,
    UserCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import CommentsThread from './commentsThread';
import CommentModal from './CommentModal';


/* ============================
    Typy
    ============================ */

type Reaction = "like" | "love" | "haha" | "wow" | "sad" | "angry";

const reactionsMap: Record<Reaction, { icon: string; label: string }> = {
    like: { icon: "👍", label: "Lubię to" },
    love: { icon: "❤️", label: "Super" },
    haha: { icon: "😆", label: "Ha ha" },
    wow: { icon: "😮", label: "Wow" },
    sad: { icon: "😢", label: "Przykro mi" },
    angry: { icon: "😡", label: "Wrrr" },
};

export type Comment = {
    id: string;
    author: {
        id: string | number;
        username?: string;
        displayName?: string;
        avatar?: string;
    };
    createdAt: string;
    text: string;
    liked: boolean;
    likes: number;
    attachments: string[];
    replies: Comment[];
    parentAuthor?: string;
    image: string | null; // Add this line
};

export type PostDTO = {
    id: string;
    author: {
        id: string | number;
        username?: string;
        displayName?: string;
        avatar?: string;
    };
    content: string;
    image?: string | null;
    createdAt: string;
    reactions: Partial<Record<Reaction, number>>;
    userReaction?: Reaction | null;
    comments?: Comment[];
};

type PostsResponse = {
    data: PostDTO[];
    total: number;
    page: number;
    limit: number;
    hasNextPage: boolean;
};


/* ============================
    usePosts (react-query) + realtime
    ============================ */
function usePosts() {
    const queryClient = useQueryClient();

    const q = useQuery<PostsResponse>({
        queryKey: ["posts"],
        queryFn: async () => {
            const res = await api.get("/public/posts");
            return res.data as PostsResponse;
        },
        staleTime: 1000 * 30,
        refetchOnWindowFocus: false,
    });

    useEffect(() => {
        const handleNew = (e: Event) => {
            const post = (e as CustomEvent).detail as PostDTO;
            queryClient.setQueryData<PostsResponse | undefined>(["posts"], (old) => {
                if (!old) return { data: [post], total: 1, page: 1, limit: 10, hasNextPage: false };
                if (old.data.find((p) => p.id === post.id)) return old;

                return {
                    ...old,
                    data: [post, ...old.data],
                    total: old.total + 1,
                };
            });
        };

        const handleUpdate = (e: Event) => {
            const updated = (e as CustomEvent).detail as PostDTO;
            queryClient.setQueryData<PostsResponse | undefined>(["posts"], (old) =>
                old ? { ...old, data: old.data.map((p) => (p.id === updated.id ? updated : p)) } : old
            );
        };

        const handleDelete = (e: Event) => {
            const id = (e as CustomEvent).detail as string;
            queryClient.setQueryData<PostsResponse | undefined>(["posts"], (old) =>
                old ? { ...old, data: old.data.filter((p) => p.id !== id), total: old.total - 1 } : old
            );
        };

        window.addEventListener("new_post", handleNew);
        window.addEventListener("update_post", handleUpdate);
        window.addEventListener("delete_post", handleDelete);

        return () => {
            window.removeEventListener("new_post", handleNew);
            window.removeEventListener("update_post", handleUpdate);
            window.removeEventListener("delete_post", handleDelete);
        };
    }, [queryClient]);

    return q;
}

/* ============================
    Mutations
    ============================ */
function useAddPost() {
    const qc = useQueryClient();

    type Vars = { content?: string; imageFile?: File | null };
    type Res = { success: boolean; post: PostDTO };

    return useMutation<Res, unknown, Vars>({
        mutationFn: async (variables: Vars) => { // 'variables' contains the data you passed to mutate
            const formData = new FormData();

            if (variables.content) {

                formData.append('content', variables.content);
            }
            // Corrected code: Use `variables.imageFile`
            if (variables.imageFile) {
                formData.append('image', variables.imageFile);
            }

            const res = await api.post("/data/posts", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return res.data as Res;
        },
        onSuccess: (data: Res) => {
            const newPost = data.post;
            qc.setQueryData<PostsResponse | undefined>(["posts"], (old) => {
                if (!old) return { data: [newPost], total: 1, page: 1, limit: 10, hasNextPage: false };
                return {
                    ...old,
                    data: [newPost, ...old.data],
                    total: old.total + 1,
                };
            });
            qc.invalidateQueries({ queryKey: ["posts"] });
        },
    });
}

function useReactToPost() {
    const qc = useQueryClient();

    type Vars = { postId: string; reaction: Reaction };
    type Res = { success: boolean; post: PostDTO };

    return useMutation<Res, unknown, Vars>({
        mutationFn: async ({ postId, reaction }: Vars) => {
            const res = await api.post(`/data/posts/${postId}/react`, { reaction });
            return res.data as Res;
        },
        onSuccess: (data: Res) => {
            const updated = data.post;
            qc.setQueryData<PostsResponse | undefined>(["posts"], (old) =>
                old ? { ...old, data: old.data.map((p) => (p.id === updated.id ? updated : p)) } : old
            );
        },
    });
}

// ============================================
// MODYFIKACJA MUTACJI DLA KOMENTARZY
// ============================================

/**
 * Mutacja do dodawania nowego komentarza. Teraz akceptuje `imageFile`.
 */
function useAddComment() {
    const qc = useQueryClient();

    type Vars = { postId: string; text: string; imageFiles?: File[] };

    return useMutation<unknown, unknown, Vars>({
        mutationFn: async (variables: Vars) => {
            const formData = new FormData();
            formData.append('content', variables.text);
            
            // Pętla po każdym pliku w tablicy i dodawanie go do FormData
            if (variables.imageFiles && variables.imageFiles.length > 0) {
                variables.imageFiles.forEach(file => {
                    formData.append('attachments', file);
                });
            }

            const res = await api.post(`/data/posts/${variables.postId}/comments`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["posts"] });
        },
    });
}

/**
 * Mutacja do odpowiadania na komentarz. Zmieniono z JSON na FormData.
 */
function useReplyToComment() {
    const qc = useQueryClient();
    type Vars = { postId: string, commentId: string, text: string, imageFile?: File | null };

    return useMutation<unknown, unknown, Vars>({
        mutationFn: async (vars: Vars) => {
            const formData = new FormData();
            formData.append('content', vars.text);
            if (vars.imageFile) {
                // Corrected line: Use 'vars.imageFile' instead of 'file'
                formData.append('attachments', vars.imageFile);
            }
            const res = await api.post(`/data/posts/${vars.postId}/comments/${vars.commentId}/replies`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["posts"] });
        },
    });
}

/**
 * Mutacja do edycji komentarza. Zmieniono z JSON na FormData.
 */
function useEditComment() {
    const qc = useQueryClient();
    type Vars = { postId: string, commentId: string, text: string, imageFile?: File | null };

    return useMutation<unknown, unknown, Vars>({
        mutationFn: async (vars: Vars) => {
            const formData = new FormData();
            formData.append('content', vars.text);
            if (vars.imageFile) {
                // Corrected line: Use 'vars.imageFile' instead of 'file'
                formData.append('attachments', vars.imageFile);
            }
            const res = await api.put(`/data/posts/${vars.postId}/comments/${vars.commentId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["posts"] });
        },
    });
}


/* ============================
    Komponent: PostsFeed
    ============================ */
export default function PostsFeed(): React.ReactElement {
    const { user } = useAuth();

    const { data: postsData, isLoading } = usePosts();
    const addPostMutation = useAddPost();
    const reactMutation = useReactToPost();
    const addCommentMutation = useAddComment();
    const replyCommentMutation = useReplyToComment();
    const editCommentMutation = useEditComment();

    const [commentModalProps, setCommentModalProps] = useState<{
        postId: string;
        action: "add" | "reply" | "edit";
        commentId?: string;
        initialText?: string;
        initialImagePreview?: string | null; // Dodano podgląd zdjęcia do edycji
        placeholderAuthor?: string;
    } | null>(null);

    const [showModal, setShowModal] = useState<boolean>(false);
    const [newPostText, setNewPostText] = useState<string>("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const [pickerOpenFor, setPickerOpenFor] = useState<string | null>(null);
    const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fallbackMale = (men);
    const fallbackFemale = (women);

    const totalReactions = (r: PostDTO["reactions"]): number =>
        Object.values(r || {}).reduce((a, b) => a + (b ?? 0), 0);

    const startLongPress = (postId: string) => {
        if (longPressTimer.current) clearTimeout(longPressTimer.current);
        longPressTimer.current = setTimeout(() => setPickerOpenFor(postId), 400);
    };
    const clearLongPress = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setSelectedFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        setPreview(null);
    };

    const handleAddPost = () => {
        if (!newPostText.trim() && !selectedFile) {
            return;
        }

        addPostMutation.mutate({
            content: newPostText.trim() || undefined,
            imageFile: selectedFile,
        }, {
            onSuccess: () => {
                setNewPostText("");
                setSelectedFile(null);
                setPreview(null);
                setShowModal(false);
            },
        });
    };

    const handleReact = (postId: string, reaction: Reaction) => {
        reactMutation.mutate({ postId, reaction });
    };

    const [imgSrc, setImgSrc] = useState<string>(
        user?.avatar || (user?.gender === "women" ? fallbackFemale : fallbackMale));

    useEffect(() => {
        setImgSrc(user?.avatar || (user?.gender === "women" ? fallbackFemale : fallbackMale));
    }, [user]);

    const posts = postsData?.data ?? [];

    if (isLoading) return <p className="p-4">Ładowanie...</p>;

    /**
     * Zaktualizowana funkcja do obsługi zapisu komentarzy.
     * Konwertuje File na Base64, aby pasowało do oczekiwanego typu.
     */
    const handleCommentSave = (text: string, imageFile?: File | null) => {
  if (!commentModalProps) return;
  const { postId, action, commentId } = commentModalProps;

  if (action === "add") {
    addCommentMutation.mutate({ postId, text, imageFiles: imageFile ? [imageFile] : [] });
  } else if (action === "reply" && commentId) {
    replyCommentMutation.mutate({ postId, commentId, text, imageFile });
  } else if (action === "edit" && commentId) {
    editCommentMutation.mutate({ postId, commentId, text, imageFile });
  }

  setCommentModalProps(null);
};

    return (
        <div className="w-full m-1 sm:m-1.5 md:m-2 space-y-4">
            {/* Warunkowe renderowanie composera posta */}
            <div className="bg-white shadow rounded-2xl p-3 sm:p-4 flex items-center gap-3">
                {user ? (
                    <>
                        <img
                            src={imgSrc}
                            alt="profil"
                            className="h-16 w-16 rounded-full object-cover shadow-lg"
                            onError={() =>
                                setImgSrc(
                                    user?.gender === "women" ? fallbackFemale : fallbackMale
                                )
                            }
                        />
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex-1 text-left border rounded-full px-4 py-2 text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring focus:ring-blue-300"
                            aria-label="Otwórz kreator posta"
                        >
                            O czym myślisz, {user?.firstName || user?.username || user?.email}?
                        </button>
                    </>
                ) : (
                    <>
                        <UserCircle className="w-10 h-10 text-gray-400" />
                        <Link to="/login" className="flex-1 w-full">
                            <button className="w-full text-left border rounded-full px-4 py-2 text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring focus:ring-blue-300">
                                Zaloguj się, aby dodać post
                            </button>
                        </Link>
                    </>
                )}
            </div>

            {/* Modal composer */}
            {user && (
                <AnimatePresence>
                    {showModal && (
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
                                <div className="flex justify-between items-center border-b pb-2 mb-3">
                                    <h2 className="text-lg font-semibold">Stwórz post</h2>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="p-1 hover:bg-gray-100 rounded-full"
                                        aria-label="Zamknij"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 mb-2">
                                    <img
                                        src={user?.avatar || (user?.gender === "women" ? fallbackFemale : fallbackMale)}
                                        alt={user?.username}
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                    <div>
                                        <p className="font-semibold">{user?.firstName ?? user?.username}</p>
                                        <p className="text-xs text-gray-500">Publiczne 🌍</p>
                                    </div>
                                </div>

                                <textarea
                                    className="w-full text-lg p-2 resize-none focus:outline-none"
                                    placeholder={`O czym myślisz, ${user?.firstName || user?.username}?`}
                                    rows={4}
                                    value={newPostText}
                                    onChange={(e) => setNewPostText(e.target.value)}
                                />

                                {preview && (
                                    <div className="relative mt-2">
                                        <img
                                            src={preview}
                                            alt="preview"
                                            className="w-full rounded-lg object-cover max-h-[70vh]"
                                        />
                                        <button
                                            onClick={handleRemoveFile}
                                            className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full"
                                            aria-label="Usuń zdjęcie"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                )}

                                <div className="mt-4 border rounded-xl p-2">
                                    <p className="text-sm text-gray-600 mb-2">Dodaj do posta</p>
                                    <div className="flex flex-wrap gap-2">
                                        <label
                                            className="cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100">
                                            <ImageIcon size={20} className="text-green-600" />
                                            <span className="text-sm">Zdjęcie/Wideo</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={handleFileChange}
                                            />
                                        </label>
                                    </div>
                                </div>

                                <button
                                    onClick={handleAddPost}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2 mt-4 font-semibold disabled:opacity-60"
                                    disabled={!newPostText.trim() && !preview}
                                >
                                    Opublikuj
                                </button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* FEED */}
            <AnimatePresence>
                {posts
                    .filter((post): post is PostDTO => !!post)
                    .map((post: PostDTO) => (
                        <motion.article
                            key={post.id}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            layout
                            className="bg-white shadow rounded-2xl overflow-hidden w-full"
                        >
                            <header className="flex justify-between items-center p-3 sm:p-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={post.author.avatar ?? "https://i.pravatar.cc/150"}
                                        alt={post.author.displayName ?? post.author.username}
                                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm sm:text-base truncate">
                                            {post.author.displayName ?? post.author.username}
                                        </p>
                                        <p className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleString()}</p>
                                    </div>
                                </div>

                                <button className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100">
                                    <MoreHorizontal size={20} />
                                </button>
                            </header>

                            {post.content && (
                                <div className="px-3 sm:px-4 pb-2 text-sm sm:text-base break-words">{post.content}</div>
                            )}

                            {post.image && (
                                <img src={post.image} alt="post" className="w-full max-h-[70vh] object-cover" />
                            )}

                            {totalReactions(post.reactions) > 0 && (
                                <div className="px-3 sm:px-4 py-1 text-sm text-gray-600 flex items-center gap-1">
                                    <div className="flex items-center gap-1">
                                        {(
                                            Object.entries(post.reactions || {}) as Array<[Reaction, number]>
                                        )
                                            .filter(([, count]) => count > 0)
                                            .slice(0, 3)
                                            .map(([key]) => (
                                                <span key={key} aria-hidden="true">
                                                    {reactionsMap[key as Reaction].icon}
                                                </span>
                                            ))}
                                    </div>
                                    <span className="ml-1">{totalReactions(post.reactions)}</span>
                                </div>
                            )}

                            <div className="border-t">
                                <div className="flex text-gray-700 text-sm sm:text-base divide-x">
                                    {/* LIKE */}
                                    <div
                                        className="relative flex-1 select-none"
                                        onMouseEnter={() => user && setPickerOpenFor(post.id)}
                                        onMouseLeave={() => user && setPickerOpenFor((v) => (v === post.id ? null : v))}
                                    >
                                        <button
                                            className="w-full py-2 sm:py-2.5 flex items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100"
                                            onClick={() => user ? handleReact(post.id, "like") : null}
                                            onPointerDown={() => user && startLongPress(post.id)}
                                            onPointerUp={clearLongPress}
                                            onPointerCancel={clearLongPress}
                                            disabled={!user}
                                            aria-label="Zareaguj na post"
                                        >
                                            <span className={post.userReaction ? "font-semibold text-blue-600" : ""}>
                                                {post.userReaction ? reactionsMap[post.userReaction].icon : "👍"}
                                            </span>
                                            <span className={post.userReaction ? "font-semibold text-blue-600" : ""}>
                                                {post.userReaction ? reactionsMap[post.userReaction].label : "Lubię to"}
                                            </span>
                                        </button>

                                        <AnimatePresence>
                                            {pickerOpenFor === post.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 6 }}
                                                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white shadow-lg rounded-full px-2 py-1 z-10"
                                                    onMouseEnter={() => setPickerOpenFor(post.id)}
                                                    onMouseLeave={() => setPickerOpenFor(null)}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        {(Object.keys(reactionsMap) as Reaction[]).map((r) => (
                                                            <button
                                                                key={r}
                                                                className="text-2xl leading-none hover:scale-125 transition-transform"
                                                                onClick={() => {
                                                                    handleReact(post.id, r);
                                                                    setPickerOpenFor(null);
                                                                }}
                                                                aria-label={reactionsMap[r].label}
                                                            >
                                                                {reactionsMap[r].icon}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* COMMENT */}
                                    {user ? (
                                        <button
                                            className="flex-1 py-2 sm:py-2.5 flex items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100"
                                            onClick={() => setCommentModalProps({ postId: post.id, action: "add" })}
                                        >
                                            <MessageCircle size={18} />
                                            <span>{`Komentuj (${(post.comments || []).length})`}</span>
                                        </button>
                                    ) : (
                                        <Link to="/login" className="flex-1 w-full">
                                            <button className="w-full py-2 sm:py-2.5 flex items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 text-gray-400">
                                                <MessageCircle size={18} />
                                                Zaloguj się
                                            </button>
                                        </Link>
                                    )}

                                    {/* SHARE */}
                                    <button
                                        className="flex-1 py-2 sm:py-2.5 flex items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100">
                                        <Share2 size={18} />
                                        Udostępnij
                                    </button>
                                </div>
                            </div>

                            {/* COMMENTS THREAD */}
                            <div className="p-3 sm:p-4 border-t">
                                <CommentsThread
                                    initialComments={post.comments || []}
                                    onReply={(commentId, authorName) =>
                                        setCommentModalProps({
                                            postId: post.id,
                                            action: "reply",
                                            commentId,
                                            placeholderAuthor: authorName
                                        })
                                    }
                                    onEdit={(commentId, initialText, initialImage) => {
                                        setCommentModalProps({
                                            postId: post.id,
                                            action: "edit",
                                            commentId,
                                            initialText,
                                            initialImagePreview: initialImage,
                                        })
                                    }}
                                />
                            </div>
                        </motion.article>
                    ))}
            </AnimatePresence>

            {/* MODAL KOMENTARZY */}
            {commentModalProps && (
                <CommentModal
                    action={commentModalProps.action}
                    initialText={commentModalProps.initialText}
                    initialImagePreview={commentModalProps.initialImagePreview}
                    onClose={() => setCommentModalProps(null)}
                    onSave={(text, imageBase64) => {
                        // Tworzenie tymczasowego pliku z Base64, jeśli to konieczne
                        const imageFile = imageBase64 ? new File([imageBase64], "temp_image.png", { type: "image/png" }) : null;
                        handleCommentSave(text, imageFile);
                    }}
                    placeholderAuthor={commentModalProps.placeholderAuthor}
                />
            )}
        </div>
    );
}