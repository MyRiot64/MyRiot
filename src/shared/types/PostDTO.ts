

export type Reaction = "like" | "love" | "haha" | "wow" | "sad" | "angry";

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
};