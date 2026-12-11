// Trip feature TypeScript types

export type TripType = "bwca" | "gaming";

export interface Trip {
  id: number;
  slug: string;
  name: string;
  type: TripType;
  year: number;
  description: string | null;
  organizerId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TripMember {
  id: number;
  role: "organizer" | "member";
  tripId: number;
  userId: number;
  joinedAt: Date;
  // joined
  userName?: string | null;
  userEmail?: string;
  userImage?: string | null;
}

export interface TripInvite {
  id: number;
  email: string;
  accepted: boolean;
  tripId: number;
  createdAt: Date;
}

export interface TripPost {
  id: number;
  title: string;
  content: string;
  type: "itinerary" | "announcement" | "note";
  tripId: number;
  authorId: number;
  createdAt: Date;
  // joined
  authorName?: string | null;
}

export interface Poll {
  id: number;
  question: string;
  description: string | null;
  deadline: Date | null;
  closed: boolean;
  tripId: number;
  createdAt: Date;
  options?: PollOption[];
}

export interface PollOption {
  id: number;
  label: string;
  pollId: number;
  votes?: PollVote[];
  voteCount?: number;
  userVoted?: boolean;
}

export interface PollVote {
  id: number;
  optionId: number;
  voterId: number;
  createdAt: Date;
}
