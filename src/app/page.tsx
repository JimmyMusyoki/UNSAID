"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowUpRight, Check, Clock3, Eye, Flag, Menu, Plus, Send, Share2, ShieldCheck, Volume2, VolumeX, Wind, X, MessageCircle, Heart, Maximize2 } from "lucide-react";

type Category = "School" | "Work" | "Relationships" | "Family" | "Friendship" | "Loss" | "Money" | "Wins" | "Spiritual" | "Other";
type FeedTab = "For You" | "New" | "Needs Support" | "Top This Week" | "Topics";
type ReactionKey = "feel" | "hug" | "proud" | "love" | "understand" | "strength";
type Mood = "heavy" | "angry" | "numb" | "okay" | "hopeful";
type Post = {
  id: string;
  category: Category;
  content: string;
  createdAt: number;
  expiresAt: number;
  warning?: string;
  reactions: Partial<Record<ReactionKey, number>>;
  mine: ReactionKey[];
  replyCount: number;
  reported?: boolean;
  atRisk?: boolean;
  allowReplies?: boolean;
  isExample?: boolean;
  mood?: Mood;
};

const categories: Category[] = ["School", "Work", "Relationships", "Family", "Friendship", "Loss", "Money", "Wins", "Spiritual", "Other"];
const feedTabs: FeedTab[] = ["For You", "New", "Needs Support", "Top This Week", "Topics"];
const lifespans = [
  { label: "1 hour", ms: 3_600_000 },
  { label: "24 hours", ms: 86_400_000 },
  { label: "7 days", ms: 604_800_000 },
];
const starterPosts: Post[] = [
  { id:"example-1", category:"School", content:"I failed the unit I studied hardest for. My parents think I'm doing fine, and every call home makes the lie a bit heavier.", createdAt:Date.now()-13*60_000, expiresAt:Date.now()+8*86_400_000, reactions:{feel:18,hug:12,proud:27}, mine:[], replyCount:0, isExample:true },
  { id:"example-2", category:"School", content:"Everyone in my class seems to understand coding except me. I nod, copy the notes, then stare at a blank screen at night.", createdAt:Date.now()-51*60_000, expiresAt:Date.now()+2*86_400_000, reactions:{feel:32,hug:21,proud:19}, mine:[], replyCount:0, isExample:true },
  { id:"example-3", category:"School", content:"I might defer this semester because of fees. I keep telling friends I'm just busy.", createdAt:Date.now()-2*3_600_000, expiresAt:Date.now()+17*86_400_000, reactions:{feel:9,hug:6,proud:24}, mine:[], replyCount:5, isExample:true },
  { id:"example-4", category:"School", content:"I graduated last week and clapped for myself in the mirror. Nobody from home could make it. I'm proud and lonely at once.", createdAt:Date.now()-5*3_600_000, expiresAt:Date.now()+5*86_400_000, reactions:{feel:41,hug:14,proud:36}, mine:[], replyCount:0, isExample:true },
  { id:"example-5", category:"School", content:"I asked a question in class today after a whole term of silence. My voice shook, but I did it.", createdAt:Date.now()-8*60_000, expiresAt:Date.now()+12*86_400_000, reactions:{feel:26,hug:8,proud:12}, mine:[], replyCount:8, isExample:true },
  { id:"example-6", category:"Work", content:"Sixty applications, two replies, both no. I still iron my shirt some mornings so I feel like someone with somewhere to go.", createdAt:Date.now()-70*60_000, expiresAt:Date.now()+3*86_400_000, reactions:{feel:22,hug:17,proud:15}, mine:[], replyCount:1, isExample:true },
  { id:"example-7", category:"Work", content:"My boss praised a colleague for my idea. I smiled. I've replayed it all week.", createdAt:Date.now()-3*3_600_000, expiresAt:Date.now()+9*86_400_000, reactions:{feel:13,hug:19,proud:31}, mine:[], replyCount:0, isExample:true },
  { id:"example-8", category:"Work", content:"I got the job and I'm terrified they'll discover they chose wrong.", createdAt:Date.now()-9*3_600_000, expiresAt:Date.now()+6*86_400_000, reactions:{feel:38,hug:29,proud:26}, mine:[], replyCount:11, isExample:true },
  { id:"example-9", category:"Work", content:"My small business had zero sales today. I don't know if I'm being patient or foolish.", createdAt:Date.now()-26*60_000, expiresAt:Date.now()+14*86_400_000, reactions:{feel:15,hug:11,proud:18}, mine:[], replyCount:0, isExample:true },
  { id:"example-10", category:"Work", content:"I earned my first salary and sent my mum some. She cried on the phone, and then I did too.", createdAt:Date.now()-4*3_600_000, expiresAt:Date.now()+4*86_400_000, reactions:{feel:44,hug:21,proud:8}, mine:[], replyCount:6, isExample:true },
  { id:"example-11", category:"Family", content:"I'm the firstborn. Everyone brings me their problems and I don't know where to take mine.", createdAt:Date.now()-34*60_000, expiresAt:Date.now()+11*86_400_000, reactions:{feel:28,hug:24,proud:14}, mine:[], replyCount:3, isExample:true },
  { id:"example-12", category:"Family", content:"Dad and I only talk about football. I wish one of us knew how to start something else.", createdAt:Date.now()-18*3_600_000, expiresAt:Date.now()+7*86_400_000, reactions:{feel:24,hug:31,proud:42}, mine:[], replyCount:0, isExample:true },
  { id:"example-13", category:"Family", content:"My parents argue quietly now. Somehow that scares me more than the shouting.", createdAt:Date.now()-21*60_000, expiresAt:Date.now()+10*86_400_000, reactions:{feel:33,hug:19,proud:38}, mine:[], replyCount:4, isExample:true },
  { id:"example-14", category:"Family", content:"I moved to the city and miss the noise I used to complain about.", createdAt:Date.now()-6*3_600_000, expiresAt:Date.now()+13*86_400_000, reactions:{feel:35,hug:27,proud:22}, mine:[], replyCount:2, isExample:true },
  { id:"example-15", category:"Family", content:"My little sister said she wants to be like me. I'm trying to become someone worth copying.", createdAt:Date.now()-42*60_000, expiresAt:Date.now()+16*86_400_000, reactions:{feel:48,hug:18,proud:16}, mine:[], replyCount:7, isExample:true },
  { id:"example-16", category:"Relationships", content:"We didn't fight. We just replied slower and slower until there was nothing left to answer.", createdAt:Date.now()-29*60_000, expiresAt:Date.now()+6*86_400_000, reactions:{feel:37,hug:31,proud:44}, mine:[], replyCount:6, isExample:true },
  { id:"example-17", category:"Relationships", content:"I like my best friend, and I'd rather ache than lose them.", createdAt:Date.now()-7*3_600_000, expiresAt:Date.now()+8*86_400_000, reactions:{feel:29,hug:35,proud:41}, mine:[], replyCount:5, isExample:true },
  { id:"example-18", category:"Relationships", content:"It's been eight months and I still save memes to send you.", createdAt:Date.now()-11*60_000, expiresAt:Date.now()+15*86_400_000, reactions:{feel:42,hug:26,proud:30}, mine:[], replyCount:0, isExample:true },
  { id:"example-19", category:"Relationships", content:"I apologised first this time. It was hard, and it was worth it.", createdAt:Date.now()-48*60_000, expiresAt:Date.now()+9*86_400_000, reactions:{feel:25,hug:20,proud:19}, mine:[], replyCount:3, isExample:true },
  { id:"example-20", category:"Relationships", content:"Someone asked if I got home safe. I didn't know how much I'd missed being asked.", createdAt:Date.now()-2*3_600_000, expiresAt:Date.now()+11*86_400_000, reactions:{feel:39,hug:33,proud:28}, mine:[], replyCount:2, isExample:true },
  { id:"example-21", category:"Friendship", content:"I'm the friend who plans everything. I stopped for a month and my phone went quiet.", createdAt:Date.now()-16*60_000, expiresAt:Date.now()+7*86_400_000, reactions:{feel:31,hug:27,proud:36}, mine:[], replyCount:0, isExample:true },
  { id:"example-22", category:"Friendship", content:"Everyone's lives are moving: weddings, jobs, travel. I'm happy for them and I feel left at the stage.", createdAt:Date.now()-4*3_600_000, expiresAt:Date.now()+12*86_400_000, reactions:{feel:20,hug:32,proud:43}, mine:[], replyCount:4, isExample:true },
  { id:"example-23", category:"Friendship", content:"I laughed all evening, got home and felt empty. I don't know why.", createdAt:Date.now()-1*3_600_000, expiresAt:Date.now()+5*86_400_000, reactions:{feel:16,hug:38,proud:46}, mine:[], replyCount:0, isExample:true },
  { id:"example-24", category:"Friendship", content:"An old friend called after three years. We picked up like it was Tuesday.", createdAt:Date.now()-36*60_000, expiresAt:Date.now()+14*86_400_000, reactions:{feel:47,hug:30,proud:21}, mine:[], replyCount:5, isExample:true },
  { id:"example-25", category:"Friendship", content:"I want to tell my friends I'm struggling, but I'm known as the funny one.", createdAt:Date.now()-8*3_600_000, expiresAt:Date.now()+3*86_400_000, reactions:{feel:23,hug:40,proud:48}, mine:[], replyCount:0, isExample:true },
  { id:"example-26", category:"Loss", content:"I still have my grandmother's number. I'm not ready for my phone to forget her.", createdAt:Date.now()-22*60_000, expiresAt:Date.now()+18*86_400_000, reactions:{feel:46,hug:50,proud:39}, mine:[], replyCount:8, isExample:true },
  { id:"example-27", category:"Loss", content:"People stopped asking after a month. I hadn't stopped missing him.", createdAt:Date.now()-5*3_600_000, expiresAt:Date.now()+6*86_400_000, reactions:{feel:34,hug:44,proud:52}, mine:[], replyCount:7, isExample:true },
  { id:"example-28", category:"Loss", content:"I cooked mum's recipe today. It wasn't the same, but the kitchen smelled like her for a while.", createdAt:Date.now()-58*60_000, expiresAt:Date.now()+10*86_400_000, reactions:{feel:51,hug:43,proud:28}, mine:[], replyCount:6, isExample:true },
  { id:"example-29", category:"Loss", content:"Our dog used to wait at the gate. I still slow down there.", createdAt:Date.now()-12*3_600_000, expiresAt:Date.now()+4*86_400_000, reactions:{feel:45,hug:39,proud:31}, mine:[], replyCount:4, isExample:true },
  { id:"example-30", category:"Loss", content:"I laughed today for the first time since the funeral, then felt guilty. I think he'd have laughed too.", createdAt:Date.now()-31*60_000, expiresAt:Date.now()+8*86_400_000, reactions:{feel:36,hug:41,proud:34}, mine:[], replyCount:5, isExample:true },
  { id:"example-31", category:"Money", content:"I said I wasn't hungry. I was. It was ten days to payday.", createdAt:Date.now()-19*60_000, expiresAt:Date.now()+7*86_400_000, reactions:{feel:27,hug:36,proud:49}, mine:[], replyCount:0, isExample:true },
  { id:"example-32", category:"Money", content:"Everyone thinks I'm doing well because of my photos. I borrowed those shoes.", createdAt:Date.now()-10*3_600_000, expiresAt:Date.now()+15*86_400_000, reactions:{feel:22,hug:29,proud:44}, mine:[], replyCount:3, isExample:true },
  { id:"example-33", category:"Money", content:"I want to help at home, but I can barely carry myself right now.", createdAt:Date.now()-14*60_000, expiresAt:Date.now()+9*86_400_000, reactions:{feel:30,hug:37,proud:41}, mine:[], replyCount:2, isExample:true },
  { id:"example-34", category:"Money", content:"I check my balance with one eye closed, as if that changes it.", createdAt:Date.now()-3*3_600_000, expiresAt:Date.now()+12*86_400_000, reactions:{feel:18,hug:24,proud:47}, mine:[], replyCount:0, isExample:true },
  { id:"example-35", category:"Money", content:"I finished paying off a debt today. Nobody knew about it, so I'm telling you.", createdAt:Date.now()-44*60_000, expiresAt:Date.now()+20*86_400_000, reactions:{feel:40,hug:17,proud:20}, mine:[], replyCount:9, isExample:true },
  { id:"example-36", category:"Wins", content:"I got out of bed, showered and went for a walk. A month ago that felt impossible.", createdAt:Date.now()-9*60_000, expiresAt:Date.now()+13*86_400_000, reactions:{feel:38,hug:34,proud:25}, mine:[], replyCount:6, isExample:true },
  { id:"example-37", category:"Wins", content:"I said no without giving five reasons.", createdAt:Date.now()-25*60_000, expiresAt:Date.now()+16*86_400_000, reactions:{feel:29,hug:18,proud:22}, mine:[], replyCount:5, isExample:true },
  { id:"example-38", category:"Wins", content:"I started again at something I'd quit. Slowly, but I started.", createdAt:Date.now()-38*60_000, expiresAt:Date.now()+11*86_400_000, reactions:{feel:43,hug:25,proud:24}, mine:[], replyCount:7, isExample:true },
  { id:"example-39", category:"Wins", content:"I told someone the truth about how I've been. They didn't run.", createdAt:Date.now()-6*3_600_000, expiresAt:Date.now()+14*86_400_000, reactions:{feel:35,hug:43,proud:30}, mine:[], replyCount:4, isExample:true },
  { id:"example-40", category:"Wins", content:"Today was ordinary and calm. I used to think that was boring. Now it feels like a gift.", createdAt:Date.now()-17*60_000, expiresAt:Date.now()+18*86_400_000, reactions:{feel:48,hug:21,proud:27}, mine:[], replyCount:8, isExample:true },
  { id:"example-41", category:"Spiritual", content:"I still pray, but lately it feels like talking into a quiet room. I'm not ready to stop.", createdAt:Date.now()-32*60_000, expiresAt:Date.now()+9*86_400_000, reactions:{feel:31,hug:28,proud:45}, mine:[], replyCount:3, isExample:true },
  { id:"example-42", category:"Spiritual", content:"I have questions about my faith that I'm scared to ask anyone at church or home.", createdAt:Date.now()-7*3_600_000, expiresAt:Date.now()+13*86_400_000, reactions:{feel:26,hug:23,proud:48}, mine:[], replyCount:2, isExample:true },
  { id:"example-43", category:"Spiritual", content:"I walked into a service late and sat at the back. I cried through one song and left lighter.", createdAt:Date.now()-50*60_000, expiresAt:Date.now()+17*86_400_000, reactions:{feel:44,hug:39,proud:29}, mine:[], replyCount:6, isExample:true },
  { id:"example-44", category:"Spiritual", content:"I'm not sure what I believe anymore. Sitting outside in the early morning is the closest I get to peace.", createdAt:Date.now()-11*3_600_000, expiresAt:Date.now()+8*86_400_000, reactions:{feel:33,hug:31,proud:50}, mine:[], replyCount:4, isExample:true },
  { id:"example-45", category:"Spiritual", content:"Something I'd prayed about for two years finally happened. I almost forgot to say thank you, so I'm saying it now.", createdAt:Date.now()-27*60_000, expiresAt:Date.now()+21*86_400_000, reactions:{feel:52,hug:24,proud:18}, mine:[], replyCount:10, isExample:true },
];

const topicQuotes: Record<Category, string> = {
  School: "The pressure to have it figured out is not the same as failing.",
  Work: "You are more than what you produce today.",
  Relationships: "Missing someone can be heavy, even when moving forward is right.",
  Family: "You can love your people and still need a little room.",
  Friendship: "The right people make room, not just when it is easy.",
  Loss: "Grief belongs here, in no rush and on no schedule.",
  Money: "Your worth is not measured by your balance.",
  Wins: "Small steps still carry you somewhere.",
  Spiritual: "Peace can arrive quietly, without having every answer.",
  Other: "There is room for feelings that do not fit a label.",
};
const feedQuotes: Record<FeedTab, string> = {
  "For You": "Real words from people just like you. Here for a little while, then gone.",
  New: "Freshly said. Freshly felt. No one has to know it came from you.",
  "Needs Support": "A few people are waiting for someone to show they understand.",
  "Top This Week": "The words people held onto most this week.",
  Topics: "Follow the feelings that feel closest to yours.",
};

function relativeTime(timestamp: number) {
  const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1_440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1_440)}d ago`;
}
function remainingTime(timestamp: number) {
  const hours = Math.max(1, Math.ceil((timestamp - Date.now()) / 3_600_000));
  return hours < 24 ? `${hours}h left` : `${Math.ceil(hours / 24)}d left`;
}
function moodForPost(post: Post): Mood {
  if (post.mood) return post.mood;
  if (["Loss", "School", "Money"].includes(post.category)) return "heavy";
  if (["Work", "Relationships", "Family"].includes(post.category)) return "angry";
  if (["Wins", "Spiritual"].includes(post.category)) return "hopeful";
  return "okay";
}

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const [posts, setPosts] = useState(starterPosts);
  const [feedTab, setFeedTab] = useState<FeedTab>("For You");
  const [topic, setTopic] = useState<Category | "All">("All");
  const [isWriting, setIsWriting] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Category>("School");
  const [warning, setWarning] = useState("");
  const [mood, setMood] = useState<Mood>("okay");
  const [lifespan, setLifespan] = useState("24 hours");
  const [customDate, setCustomDate] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [followedTopics, setFollowedTopics] = useState<Category[]>(["Relationships"]);
  const [mutedTopics, setMutedTopics] = useState<Category[]>([]);
  const [hiddenPosts, setHiddenPosts] = useState<string[]>([]);
  const [openPostMenu, setOpenPostMenu] = useState<string>("");
  const [loadedCount, setLoadedCount] = useState(10);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [newPostsWaiting, setNewPostsWaiting] = useState(false);
  const [crisisNotice, setCrisisNotice] = useState(false);
  const [breathOpen, setBreathOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [reportPostId, setReportPostId] = useState("");
  const [cursorGlow, setCursorGlow] = useState({ x: -100, y: -100 });
  const loadSentinel = useRef<HTMLDivElement>(null);
  const holdTimer = useRef<number | null>(null);
  const [artTilt, setArtTilt] = useState({ x: 0, y: 0 });
  const [selectedSharePost, setSelectedSharePost] = useState<Post | null>(null);
  const [shareCardUrl, setShareCardUrl] = useState("");
  const [shareCardBlob, setShareCardBlob] = useState<Blob | null>(null);
  const [maximizedPost, setMaximizedPost] = useState<Post | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroGlowRef = useRef<HTMLDivElement>(null);
  const heroDotRef = useRef<HTMLDivElement>(null);
  const heroRingRef = useRef<HTMLDivElement>(null);
  const heroRingLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!maximizedPost) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMaximizedPost(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [maximizedPost]);

  const rankedPosts = useMemo(() => {
    const safePosts = posts.filter((post) =>
      post.expiresAt > Date.now() &&
      !post.reported &&
      !post.atRisk &&
      !hiddenPosts.includes(post.id) &&
      !mutedTopics.includes(post.category)
    );

    if (feedTab === "New") return [...safePosts].sort((a, b) => b.createdAt - a.createdAt);
    if (feedTab === "Needs Support") return [...safePosts].filter((post) => post.replyCount === 0).sort((a, b) => a.createdAt - b.createdAt);
    if (feedTab === "Top This Week") return [...safePosts].sort((a, b) => {
      const scoreA = Object.values(a.reactions).reduce((sum, value) => sum + value, 0) + a.replyCount * 3;
      const scoreB = Object.values(b.reactions).reduce((sum, value) => sum + value, 0) + b.replyCount * 3;
      return scoreB - scoreA;
    });
    if (feedTab === "Topics" && topic !== "All") return [...safePosts].filter((post) => post.category === topic).sort((a, b) => b.createdAt - a.createdAt);

    const ranked = [...safePosts].sort((a, b) => {
      const ageA = (Date.now() - a.createdAt) / 3_600_000;
      const ageB = (Date.now() - b.createdAt) / 3_600_000;
      const scoreA = 1 / (ageA + 2) + (a.replyCount === 0 ? 0.6 : 0) + (followedTopics.includes(a.category) ? 0.5 : 0);
      const scoreB = 1 / (ageB + 2) + (b.replyCount === 0 ? 0.6 : 0) + (followedTopics.includes(b.category) ? 0.5 : 0);
      return scoreB - scoreA;
    });

    const mixed: Post[] = [];
    const usedCategories = new Set<Category>();
    while (ranked.length) {
      const nextIndex = ranked.findIndex((post) => !usedCategories.has(post.category));
      const index = nextIndex >= 0 ? nextIndex : 0;
      const [post] = ranked.splice(index, 1);
      mixed.push(post);
      if (usedCategories.has(post.category)) usedCategories.clear();
      usedCategories.add(post.category);
    }
    return mixed;
  }, [posts, hiddenPosts, mutedTopics, followedTopics, feedTab, topic]);

  const visiblePosts = rankedPosts.slice(0, loadedCount);

  useEffect(() => {
    const saved = window.sessionStorage.getItem("unsaid-feed-scroll");
    if (saved) window.requestAnimationFrame(() => window.scrollTo({ top: Number(saved), behavior: "instant" as ScrollBehavior }));
    const savePlace = () => window.sessionStorage.setItem("unsaid-feed-scroll", String(window.scrollY));
    window.addEventListener("scroll", savePlace, { passive: true });
    return () => window.removeEventListener("scroll", savePlace);
  }, []);

  useEffect(() => {
    const sentinel = loadSentinel.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || loadingMore || loadedCount >= rankedPosts.length) return;
      setLoadingMore(true);
      window.setTimeout(() => {
        setLoadedCount((count) => Math.min(count + 10, rankedPosts.length));
        setLoadingMore(false);
      }, 650);
    }, { rootMargin: "300px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [rankedPosts.length, loadedCount, loadingMore]);

  useEffect(() => {
    const timer = window.setTimeout(() => setNewPostsWaiting(true), 30_000);
    return () => window.clearTimeout(timer);
  }, []);

  const publish = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const customExpiry = customDate ? new Date(customDate).getTime() : 0;
    const duration = lifespans.find((item) => item.label === lifespan)?.ms ?? 86_400_000;
    const expiresAt = lifespan === "Custom" && customExpiry > Date.now() ? customExpiry : Date.now() + duration;
    const atRisk = /\b(suicide|suicidal|self[- ]?harm|kill myself|end my life|hurt myself)\b/i.test(trimmed);
    setPosts((current) => [{ id: crypto.randomUUID(), category, content: trimmed, createdAt: Date.now(), expiresAt, warning: warning || undefined, reactions: { feel: 0, hug: 0, proud: 0 }, mine: [], replyCount: 0, atRisk, mood }, ...current]);
    setContent(""); setWarning(""); setMood("okay"); setShowWarning(false); setIsWriting(false); setFeedTab("For You"); setLoadedCount(10);
    if (atRisk) setCrisisNotice(true);
    else {
      setNotice("Your words are out there, and they'll be gone when their time comes.");
      window.setTimeout(() => setNotice(""), 4200);
    }
  };
  const react = (postId: string, key: ReactionKey) => {
    setPosts((current) => current.map((post) => {
      if (post.id !== postId || post.expiresAt <= Date.now()) return post;
      const wasAdded = post.mine.includes(key);
      return { ...post, reactions: { ...post.reactions, [key]: (post.reactions[key] ?? 0) + (wasAdded ? -1 : 1) }, mine: wasAdded ? post.mine.filter((item) => item !== key) : [...post.mine, key] };
    }));
    setMaximizedPost((current) => {
      if (!current || current.id !== postId || current.expiresAt <= Date.now()) return current;
      const wasAdded = current.mine.includes(key);
      return { ...current, reactions: { ...current.reactions, [key]: (current.reactions[key] ?? 0) + (wasAdded ? -1 : 1) }, mine: wasAdded ? current.mine.filter((item) => item !== key) : [...current.mine, key] };
    });
  };
  const hidePost = (postId: string) => {
    setHiddenPosts((current) => [...current, postId]);
    setOpenPostMenu("");
    setNotice("Post hidden from your feed.");
  };
  const muteTopic = (selectedTopic: Category) => {
    setMutedTopics((current) => current.includes(selectedTopic) ? current : [...current, selectedTopic]);
    setOpenPostMenu("");
    setNotice(`You muted ${selectedTopic}.`);
  };
  const toggleFollowTopic = (selectedTopic: Category) => {
    setFollowedTopics((current) => current.includes(selectedTopic) ? current.filter((item) => item !== selectedTopic) : [...current, selectedTopic]);
  };
  const reportPost = (postId: string) => {
    setPosts((current) => current.map((post) => post.id === postId ? { ...post, reported: true } : post));
    setOpenPostMenu("");
    setNotice("Thanks for looking out. This post is held for moderator review.");
  };
  const sharePost = async (post: Post) => {
    const shareData = { title: "A note from UNSAID", text: post.content, url: `${window.location.origin}/#post-${post.id}` };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
        setNotice("Post link copied.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNotice("Sharing isn't available right now.");
    }
  };
  const openShareCard = async (post: Post) => {
    setSelectedSharePost(post);
    setNotice("");
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.fillStyle = "#f4f1e9";
    context.fillRect(0, 0, 1080, 1080);
    context.fillStyle = "#ded9e8";
    context.beginPath(); context.arc(860, 175, 250, 0, Math.PI * 2); context.fill();
    context.fillStyle = "#b6afc9";
    context.beginPath(); context.arc(860, 175, 110, 0, Math.PI * 2); context.fill();
    context.strokeStyle = "rgba(130,124,153,.42)";
    context.lineWidth = 3;
    context.beginPath(); context.ellipse(850, 260, 330, 170, -0.28, 0, Math.PI * 2); context.stroke();

    context.fillStyle = "#282724";
    context.font = "700 42px Georgia";
    context.fillText("unsaid.", 82, 120);
    context.fillStyle = "#77756f";
    context.font = "600 24px Arial";
    context.fillText(post.category.toUpperCase(), 84, 205);

    context.fillStyle = "#282724";
    context.font = "54px Georgia";
    const maxWidth = 820;
    const words = post.content.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        lines.push(line); line = word;
      } else line = test;
    }
    if (line) lines.push(line);

    const lineHeight = 72;
    const startY = 360 - ((Math.min(lines.length, 8) - 1) * lineHeight) / 2;
    lines.slice(0, 8).forEach((text, index) => context.fillText(text, 84, startY + index * lineHeight));

    context.fillStyle = "#77756f";
    context.font = "24px Arial";
    context.fillText("A space to let it out.", 84, 965);
    context.fillText("unheard.space", 84, 1005);

    canvas.toBlob((blob) => {
      if (!blob) return;
      setShareCardBlob(blob);
      setShareCardUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(blob);
      });
    }, "image/png", 1);
  };
  const startHold = (postId: string) => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setOpenPostMenu(postId), 550);
  };
  const endHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  };
  const loadNewPosts = () => {
    setNewPostsWaiting(false);
    setLoadedCount((count) => Math.min(count + 10, rankedPosts.length));
    setNotice("You're up to date.");
  };

  useEffect(() => {
    setLoadingFeed(true);
    const timer = window.setTimeout(() => setLoadingFeed(false), 520);
    return () => window.clearTimeout(timer);
  }, [feedTab, topic]);

  const feedQuote = feedTab === "Topics" && topic !== "All" ? topicQuotes[topic] : feedQuotes[feedTab];

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const glow = heroGlowRef.current;
    const dot = heroDotRef.current;
    const ring = heroRingRef.current;
    const ringLabel = heroRingLabelRef.current;
    if (!glow || !dot || !ring || !ringLabel) return;

    let frame = 0;
    let active = false;
    let lastSparkle = 0;
    let mouseX = 0;
    let mouseY = 0;
    let glowX = 0;
    let glowY = 0;
    let ringX = 0;
    let ringY = 0;

    const setHover = (target: EventTarget | null) => {
      const element = target instanceof Element ? target.closest("[data-cursor]") : null;
      if (element) {
        const label = element.getAttribute("data-cursor") || "";
        const isPrimary = element.classList.contains("hero-button");
        ringLabel.textContent = label;
        ring.classList.add("is-hovering");
        ring.classList.toggle("is-primary", isPrimary);
      } else {
        ringLabel.textContent = "";
        ring.classList.remove("is-hovering", "is-primary");
      }
    };

    const spawnSparkle = (x: number, y: number) => {
      const symbols = ["✦", "✧", "✳", "♡", "·"];
      const colors = ["#6B5BC4", "#C8563A", "#B8506A", "#2E8F8A", "#B7871F"];
      const sparkle = document.createElement("span");
      sparkle.className = "hero-sparkle";
      sparkle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      sparkle.style.left = `${x}px`;
      sparkle.style.top = `${y}px`;
      sparkle.style.color = colors[Math.floor(Math.random() * colors.length)];
      const drift = (Math.random() - 0.5) * 26;
      sparkle.style.setProperty("--sparkle-drift", `${drift}px`);
      hero.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 900);
    };

    const animate = () => {
      glowX += (mouseX - glowX) * 0.07;
      glowY += (mouseY - glowY) * 0.07;
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;

      glow.style.transform = `translate3d(${glowX - 190}px, ${glowY - 190}px, 0)`;
      ring.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0)`;
      dot.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
      frame = window.requestAnimationFrame(animate);
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      active = true;
      hero.classList.add("hero-cursor-active");
      glow.classList.add("is-visible");
      dot.classList.add("is-visible");
      ring.classList.add("is-visible");
      const rect = hero.getBoundingClientRect();
      mouseX = ringX = glowX = event.clientX - rect.left;
      mouseY = ringY = glowY = event.clientY - rect.top;
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!active) onPointerEnter(event);
      const rect = hero.getBoundingClientRect();
      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;
      setHover(event.target);

      const now = performance.now();
      if (now - lastSparkle > 70) {
        spawnSparkle(mouseX, mouseY);
        lastSparkle = now;
      }
    };

    const onPointerLeave = () => {
      active = false;
      hero.classList.remove("hero-cursor-active");
      glow.classList.remove("is-visible");
      dot.classList.remove("is-visible");
      ring.classList.remove("is-visible", "is-hovering", "is-primary");
      ringLabel.textContent = "";
      setHover(null);
    };

    hero.addEventListener("pointerenter", onPointerEnter);
    hero.addEventListener("pointermove", onPointerMove);
    hero.addEventListener("pointerleave", onPointerLeave);

    return () => {
      hero.removeEventListener("pointerenter", onPointerEnter);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(frame);
      hero.querySelectorAll(".hero-sparkle").forEach((sparkle) => sparkle.remove());
      hero.classList.remove("hero-cursor-active");
    };
  }, []);

  return (
    <main className="app">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="UNSAID home"><span className="brand-mark"><span /></span><span>unsaid<span className="brand-period">.</span></span></a>
        <nav className={mobileNav ? "nav nav-open" : "nav"} aria-label="Main navigation">
          <a className="nav-link active" href="#home" onClick={() => setMobileNav(false)}>Home</a>
          <a className="nav-link" href="#feed" onClick={() => { setFeedTab("For You"); setTopic("All"); setMobileNav(false); }}>Explore</a>
          <button className="nav-link" onClick={() => { setIsWriting(true); setMobileNav(false); }}>Write</button>
          <a className="nav-link" href="#about" onClick={() => setMobileNav(false)}>About</a>
        </nav>
        <div className="top-actions">
          <button className="write-button" onClick={() => setIsWriting(true)}><Plus size={17} strokeWidth={2.2} /><span>Let it out</span></button>
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <section className="hero" id="home" ref={heroRef} onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
        setArtTilt({ x, y });
      }} onPointerLeave={() => setArtTilt({ x: 0, y: 0 })}>
        <div className="hero-cursor-glow" ref={heroGlowRef} aria-hidden="true" />
        <div className="hero-cursor-dot" ref={heroDotRef} aria-hidden="true" />
        <div className="hero-cursor-ring" ref={heroRingRef} aria-hidden="true"><span ref={heroRingLabelRef} /></div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> Anonymous. Gentle. Temporary.</div>
          <h1>Some things just<br />need to be <em>said.</em></h1>
          <p>A quiet corner of the internet for everything you’ve been holding in. No names. No judgement. Just people who get it.</p>
          <div className="hero-actions">
            <button className="hero-button" data-cursor="Write" onClick={() => setIsWriting(true)}>Let it out <ArrowUpRight size={17} /></button>
            <a className="hero-secondary-link" data-cursor="Read" href="#feed">Read what others said</a>
          </div>
          <div className="hero-note"><ShieldCheck size={15} /> No account. No identity. Posts disappear.</div>
        </div>
        <div className="hero-art" aria-hidden="true" style={{ transform: `translate3d(${artTilt.x * 0.35}px, ${artTilt.y * 0.35}px, 0) rotateX(${-artTilt.y * 0.35}deg) rotateY(${artTilt.x * 0.35}deg)` }}>
          <div className="art-circle circle-back" /><div className="art-circle circle-front" />
          <div className="art-sun" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span><span className="art-spark spark-three">·</span>
          <div className="art-caption"><span>your words,</span><br /><em>held gently.</em></div>
          <div className="art-leaf leaf-one" /><div className="art-leaf leaf-two" /><div className="art-stem" />
        </div>
        <div className="hero-bottom"><span>01 — A place to begin again</span><span className="hero-scroll">SCROLL TO LISTEN <ArrowDown size={13} /></span></div>
      </section>

      <section className="feed-section" id="feed">
        <div className="feed-heading"><div><div className="eyebrow feed-eyebrow"><span className="eyebrow-dot" /> THE COMMUNITY</div><h2>You're not the only one.</h2><p className="feed-quote">“{feedQuote}”</p></div><div className="feed-aside"><span className="live-dot" /> A quiet place, always open</div></div>
        <div className="feed-layout">
          <aside className="feed-sidebar">
            <span className="sidebar-label">YOUR TOPICS</span>
            {categories.map((item) => (
              <div className={`topic-control ${mutedTopics.includes(item) ? "muted" : ""}`} key={item}>
                <button className={`topic-name ${topic === item ? "selected" : ""}`} onClick={() => { setFeedTab("Topics"); setTopic(item); setLoadedCount(10); }}>
                  <span>{item}</span>
                </button>
                <button className={`topic-follow ${followedTopics.includes(item) ? "following" : ""}`} onClick={() => toggleFollowTopic(item)} aria-label={`${followedTopics.includes(item) ? "Unfollow" : "Follow"} ${item}`}>
                  {followedTopics.includes(item) ? "Following" : "Follow"}
                </button>
                <button className="topic-mute" onClick={() => mutedTopics.includes(item) ? setMutedTopics((current) => current.filter((name) => name !== item)) : muteTopic(item)} aria-label={`${mutedTopics.includes(item) ? "Unmute" : "Mute"} ${item}`}>
                  {mutedTopics.includes(item) ? "Unmute" : "Mute"}
                </button>
              </div>
            ))}
            <div className="sidebar-divider" />
            <div className="sidebar-prompt"><span className="prompt-flower">✳</span><p>Something on your mind?</p><span>There’s room for it here.</span></div>
          </aside>
          <div className="post-list">
            <div className="feed-tabs" role="tablist" aria-label="Choose feed">
              {feedTabs.map((tab) => <button key={tab} role="tab" aria-selected={feedTab === tab} className={feedTab === tab ? "active" : ""} onClick={() => { setFeedTab(tab); if (tab !== "Topics") setTopic("All"); setLoadedCount(10); }}>{tab}</button>)}
            </div>
            {feedTab === "Topics" && <div className="topic-strip">{categories.map((item) => <button key={item} className={topic === item ? "active" : ""} onClick={() => setTopic(item)}>{item}</button>)}</div>}
            {newPostsWaiting && <button className="new-posts-button" onClick={loadNewPosts}>New posts <span>↑</span></button>}
            {loadingFeed ? (
              <div className="feed-loading" role="status" aria-label="Loading posts">
                {[0, 1, 2].map((item) => <div className="feed-skeleton" key={item}><div className="skeleton-line skeleton-meta" /><div className="skeleton-line skeleton-title" /><div className="skeleton-line skeleton-copy" /><div className="skeleton-line skeleton-actions" /></div>)}
              </div>
            ) : <AnimatePresence mode="popLayout">
              {visiblePosts.map((post, index) => (
                <motion.article id={`post-${post.id}`} className="post" key={post.id} onPointerDown={() => startHold(post.id)} onPointerUp={endHold} onPointerCancel={endHold} onPointerLeave={endHold} onContextMenu={(event) => { event.preventDefault(); setOpenPostMenu(post.id); }} layout initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }} transition={{ duration: prefersReducedMotion ? 0 : 0.26, delay: prefersReducedMotion ? 0 : Math.min(index * 0.035, 0.14) }}>
                  <div className="post-top"><div className="post-meta"><span className={`category-dot category-${post.category.toLowerCase()}`} /><span className="post-category">{post.category}</span><span className={`mood-tag mood-${moodForPost(post).toLowerCase()}`}>{moodForPost(post)}</span><span className="meta-separator">·</span><span>{relativeTime(post.createdAt)}</span></div><div className="post-expiry"><Clock3 size={13} /> {remainingTime(post.expiresAt)}</div></div>
                  {post.warning && !showWarning && <button className="warning-cover" onClick={() => setShowWarning(true)}><Eye size={15} /> Content note: {post.warning}<span>Show post</span></button>}
                  {(!post.warning || showWarning) && <p className="post-content">{post.content}</p>}
                  <div className="post-bottom">
                    <div className="reaction-row">
                      <button className={`reaction like-button ${post.mine.includes("feel") ? "reacted" : ""}`} onClick={() => react(post.id, "feel")} aria-label={`Like post, ${post.reactions.feel} likes`} title="Like">
                        <Heart className="heart-icon" size={18} fill={post.mine.includes("feel") ? "currentColor" : "none"} strokeWidth={1.8} />
                        <span className="reaction-count">{post.reactions.feel}</span>
                      </button>
                    </div>
                    <div className="post-actions"><button className="share-button" onClick={() => sharePost(post)} aria-label="Share this post"><Share2 size={14} /></button><button className="maximize-button" onClick={() => setMaximizedPost(post)} aria-label="Maximize this post" title="Maximize post"><Maximize2 size={14} /></button><button className="post-menu-button" onClick={() => setOpenPostMenu(openPostMenu === post.id ? "" : post.id)} aria-label="Post options">•••</button></div>
                    {openPostMenu === post.id && <div className="post-menu"><button onClick={() => hidePost(post.id)}>Hide post</button><button onClick={() => muteTopic(post.category)}>Mute {post.category}</button><button className="post-menu-report" onClick={() => reportPost(post.id)}><Flag size={12} /> Report post</button></div>}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>}
            {visiblePosts.length === 0 && <div className="empty-state"><span>✳</span><h3>A little quiet here.</h3><p>There are no posts to show in this view.</p><button className="hero-button" onClick={() => setIsWriting(true)}>Write anonymously <ArrowUpRight size={16} /></button></div>}
            {loadingMore && <div className="feed-loading compact" role="status" aria-label="Loading more posts">{[0, 1].map((item) => <div className="feed-skeleton" key={item}><div className="skeleton-line skeleton-meta" /><div className="skeleton-line skeleton-title" /><div className="skeleton-line skeleton-copy" /><div className="skeleton-line skeleton-actions" /></div>)}</div>}
            <div ref={loadSentinel} className="load-sentinel" />
            <div className="end-note"><span>✳</span><p>Nothing lasts forever here.<br /><strong>And that’s part of the kindness.</strong></p></div>
          </div>
        </div>
      </section>
      <footer id="about"><a className="brand footer-brand" href="#home"><span className="brand-mark"><span /></span><span>unsaid<span className="brand-period">.</span></span></a><span className="footer-line">A space to let it out. A little less alone.</span></footer>

      <AnimatePresence>{isWriting && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setIsWriting(false); }}>
        <motion.section className="write-modal" role="dialog" aria-modal="true" aria-labelledby="write-title" initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.24 }}>
          <div className="modal-top"><button className="back-button" onClick={() => setIsWriting(false)}><ArrowLeft size={17} /> Back</button><button className="icon-button close-button" onClick={() => setIsWriting(false)} aria-label="Close writing window"><X size={19} /></button></div>
          <div className="modal-heading"><span className="eyebrow"><span className="eyebrow-dot" /> A MOMENT FOR YOU</span><h2 id="write-title">Let it out.</h2><p>You don’t have to keep it inside.</p></div>
          <label className="sr-only" htmlFor="confession">Your message</label><textarea id="confession" className="confession-input" maxLength={1200} placeholder="What’s weighing on your heart today?" value={content} onChange={(event) => setContent(event.target.value)} autoFocus />
          <div className="character-count">{content.length} / 1,200</div>
          <div className="form-row"><span className="form-label">This is about</span><div className="category-pills">{categories.map((item) => <button key={item} className={`category-pill ${category === item ? "chosen" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
          <div className="form-row warning-row"><div><span className="form-label">Content note</span><span className="form-hint">Optional, if it helps others feel ready.</span></div><button className={`toggle ${warning ? "toggle-on" : ""}`} onClick={() => setWarning(warning ? "" : "Sensitive topic")} aria-label="Toggle content note"><span /></button></div>
          {warning && <input className="warning-input" value={warning} onChange={(event) => setWarning(event.target.value)} maxLength={64} aria-label="Content note text" />}
          <div className="form-row expiry-row"><div><span className="form-label">Your words will stay for</span><span className="form-hint">Then they’re gone. No archive.</span></div><select className="expiry-select" value={lifespan} onChange={(event) => setLifespan(event.target.value)} aria-label="Choose expiration"><option>1 hour</option><option>24 hours</option><option>7 days</option><option>Custom</option></select></div>
          {lifespan === "Custom" && <input type="datetime-local" className="warning-input date-input" value={customDate} onChange={(event) => setCustomDate(event.target.value)} min={new Date().toISOString().slice(0, 16)} aria-label="Custom expiration date and time" />}
          <div className="form-row"><span className="form-label">How does this feel?</span><div className="mood-pills">{(["heavy", "angry", "numb", "okay", "hopeful"] as Mood[]).map((item) => <button key={item} type="button" className={`mood-option mood-${item.toLowerCase()} ${mood === item ? "chosen" : ""}`} onClick={() => setMood(item)}>{item}</button>)}</div></div>
          <button className="publish-button" disabled={!content.trim()} onClick={publish}><Send size={16} /> Publish anonymously</button>
          <div className="modal-privacy"><ShieldCheck size={14} /> No account. No identity. Just your words.</div>
        </motion.section>
      </motion.div>}</AnimatePresence>
      <AnimatePresence>{notice && <motion.div className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><Check size={16} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></motion.div>}</AnimatePresence>
      <AnimatePresence>{crisisNotice && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.section className="crisis-modal" role="dialog" aria-modal="true" aria-labelledby="crisis-title" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <span className="crisis-icon">✳</span><h2 id="crisis-title">You don't have to carry this alone.</h2><p>Your words have been held for review. If you might be in immediate danger, contact local emergency services now.</p><div className="crisis-actions"><a href="https://findahelpline.com" target="_blank" rel="noreferrer">Find a crisis helpline</a><a href="tel:988">Call or text 988</a></div><button onClick={() => setCrisisNotice(false)}>I'm okay to keep browsing</button>
        </motion.section>
      </motion.div>}</AnimatePresence>
      <button className="floating-post-button" onClick={() => setIsWriting(true)} aria-label="Write an anonymous post"><Plus size={18} strokeWidth={2.2} /><span>Let it out</span></button>

      <AnimatePresence>{maximizedPost && <motion.div className="maximized-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setMaximizedPost(null); }}>
        <motion.article className="maximized-post" role="dialog" aria-modal="true" aria-label="Maximized post" initial={{ opacity: 0, y: 18, scale: 0.975 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.985 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
          <div className="maximized-post-top">
            <div className="post-meta"><span className={`category-dot category-${maximizedPost.category.toLowerCase()}`} /><span className="post-category">{maximizedPost.category}</span><span className={`mood-tag mood-${moodForPost(maximizedPost).toLowerCase()}`}>{moodForPost(maximizedPost)}</span><span className="meta-separator">·</span><span>{relativeTime(maximizedPost.createdAt)}</span></div>
            <button className="icon-button close-button" onClick={() => setMaximizedPost(null)} aria-label="Close maximized post"><X size={19} /></button>
          </div>
          <p className="maximized-post-content">{maximizedPost.content}</p>
          <div className="maximized-post-bottom">
            <button className={`reaction like-button ${maximizedPost.mine.includes("feel") ? "reacted" : ""}`} onClick={() => react(maximizedPost.id, "feel")} aria-label={`Like post, ${maximizedPost.reactions.feel} likes`}>
              <Heart className="heart-icon" size={18} fill={maximizedPost.mine.includes("feel") ? "currentColor" : "none"} strokeWidth={1.8} /><span className="reaction-count">{maximizedPost.reactions.feel}</span>
            </button>
            <span className="post-expiry"><Clock3 size={13} /> {remainingTime(maximizedPost.expiresAt)}</span>
          </div>
        </motion.article>
      </motion.div>}</AnimatePresence>
    </main>
  );
}
