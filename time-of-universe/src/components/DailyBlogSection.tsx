import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Edit3,
  Feather,
  Flame,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { COSMIC_ESSAYS, HERO_ECLIPSE_IMAGE } from '../data/universeData';
import {
  auth,
  checkIsAdminUser,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export const BLOG_CATEGORIES = [
  'Astronomy',
  'Timekeeping',
  'Sky Events',
  'Solar & Eclipse',
  'Deep Space',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
export type BlogStatus = 'published' | 'draft';

export interface DailyBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  publishDate: string;
  coverImage: string;
  status: BlogStatus;
  readTimeMinutes: number;
  authorId: string;
  authorName: string;
  createdAtMs: number;
  updatedAtMs: number;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
const LIMITS = {
  titleMin: 3,
  titleMax: 160,
  slugMin: 3,
  slugMax: 160,
  excerptMin: 10,
  excerptMax: 400,
  contentMin: 20,
  contentMax: 20000,
  coverImageMax: 500,
  authorNameMin: 1,
  authorNameMax: 80,
} as const;

const COVER_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'No Cover Image', url: '' },
  { label: 'Solar Eclipse Corona', url: HERO_ECLIPSE_IMAGE },
  ...COSMIC_ESSAYS.map((essay) => ({
    label: essay.category,
    url: essay.image,
  })),
];

const DAILY_TEMPLATES: Array<{
  label: string;
  category: BlogCategory;
  titlePrefix: string;
  excerpt: string;
  content: string;
}> = [
  {
    label: 'Sky Watch Tonight',
    category: 'Sky Events',
    titlePrefix: 'Tonight Sky Brief:',
    excerpt:
      'Key constellations, lunar illumination, and planetary visibility windows for observers across North America tonight.',
    content:
      'Clear evening skies tonight offer a favorable window right after astronomical twilight. Look toward the southern horizon as darkness deepens to trace bright seasonal constellations and track the current lunar phase.\n\nFor the sharpest view, allow 15 minutes for dark adaptation away from streetlights. Binoculars will reveal crisp lunar crater shadows along the terminator as well as bright open star clusters high overhead.',
  },
  {
    label: 'Solar & Space Weather',
    category: 'Solar & Eclipse',
    titlePrefix: 'Solar & Corona Update:',
    excerpt:
      'Daily geomagnetic activity summary, coronal stream outlook, and high-latitude aurora visibility forecast.',
    content:
      'Solar wind telemetry today indicates steady plasma flow across Earth’s magnetosphere. Mid-latitude observers can monitor evening horizon conditions while high-latitude skywatchers keep watch for faint auroral arcs after local midnight.\n\nRemember that upcoming solar eclipse geometry depends on exact lunar apogee and perigee distances, shifting totality and annularity durations by several minutes.',
  },
  {
    label: 'Timekeeping Brief',
    category: 'Timekeeping',
    titlePrefix: 'Chronometer Note:',
    excerpt:
      'A concise daily note on atomic UTC synchronization, US timezone offsets, and solar noon drift.',
    content:
      'Because Earth’s orbit is slightly elliptical and its axis is tilted by 23.44 degrees, apparent solar noon drifts ahead of or behind civil clock noon throughout the year—a pattern described by the Equation of Time.\n\nMeanwhile, Coordinated Universal Time (UTC) anchors all global and US civil timezones (EST, CST, MST, PST) to cesium atomic standards to keep navigation and observatories synchronized to the millisecond.',
  },
  {
    label: 'Deep Space Note',
    category: 'Deep Space',
    titlePrefix: 'Deep Space Dispatch:',
    excerpt:
      'Exploring cosmic distances, light-travel time, and notable nebulae or galaxies visible in current seasonal skies.',
    content:
      'Every photon reaching our telescopes from deep space carries a snapshot from the distant past. Light from the Andromeda Galaxy takes roughly 2.5 million years to cross intergalactic space before arriving in your eyepiece tonight.\n\nWhen logging deep-sky targets from suburban or rural skies, note the local Bortle darkness rating and wait until your target climbs above 30 degrees altitude to minimize atmospheric distortion.',
  },
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildSlug(input: string): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return clean.length >= 3 ? clean : `cosmic-dispatch-${Date.now().toString(36)}`;
}

function isValidCoverUrl(url: string): boolean {
  return (
    url === '' ||
    url.startsWith('https://') ||
    url.startsWith('/assets/') ||
    url.startsWith('/src/assets/')
  );
}

function computeReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(60, Math.ceil(words / 180)));
}

function computeDailyStreak(posts: DailyBlogPost[], todayStr: string): number {
  const publishedDates = new Set(
    posts.filter((p) => p.status === 'published').map((p) => p.publishDate)
  );
  if (publishedDates.size === 0) return 0;

  const cursor = new Date(`${todayStr}T12:00:00Z`);
  if (!publishedDates.has(todayStr)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (publishedDates.has(key)) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export const DailyBlogSection: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const [posts, setPosts] = useState<DailyBlogPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<'all' | BlogCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BlogStatus>('all');

  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<BlogCategory>('Astronomy');
  const [publishDate, setPublishDate] = useState<string>(() => getTodayDateString());
  const [status, setStatus] = useState<BlogStatus>('published');
  const [authorName, setAuthorName] = useState<string>('Observatory Desk');
  const [coverImage, setCoverImage] = useState<string>(HERO_ECLIPSE_IMAGE);
  const [excerpt, setExcerpt] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activePost, setActivePost] = useState<DailyBlogPost | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [adminPortalOpen, setAdminPortalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin' || window.location.hash === '#studio';
  });

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash;
      if (h === '#admin' || h === '#studio') {
        setAdminPortalOpen(true);
        window.setTimeout(() => {
          document.getElementById('daily-blog')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setAdminPortalOpen((prev) => !prev);
        document.getElementById('daily-blog')?.scrollIntoView({ behavior: 'smooth' });
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const adminOk = await checkIsAdminUser(nextUser);
      setIsAdmin(adminOk);
      if (nextUser?.displayName) {
        setAuthorName(nextUser.displayName.slice(0, LIMITS.authorNameMax));
      }
      if (adminOk) {
        setAdminPortalOpen(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadPosts = useCallback(async () => {
    if (!authReady) return;
    setLoadingPosts(true);
    const collectionPath = 'blogPosts';
    try {
      const postsRef = collection(db, collectionPath);
      const q = isAdmin
        ? query(postsRef, limit(50))
        : query(postsRef, where('status', '==', 'published'), limit(50));
      const snapshot = await getDocs(q);

      const loaded: DailyBlogPost[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdTs = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : 0;
        const updatedTs = d.updatedAt instanceof Timestamp ? d.updatedAt.toMillis() : createdTs;
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          slug: String(d.slug ?? docSnap.id),
          excerpt: String(d.excerpt ?? ''),
          content: String(d.content ?? ''),
          category: BLOG_CATEGORIES.includes(d.category as BlogCategory)
            ? (d.category as BlogCategory)
            : 'Astronomy',
          publishDate: String(d.publishDate ?? getTodayDateString()),
          coverImage: String(d.coverImage ?? ''),
          status: d.status === 'draft' ? 'draft' : 'published',
          readTimeMinutes: Number(d.readTimeMinutes ?? 2),
          authorId: String(d.authorId ?? ''),
          authorName: String(d.authorName ?? 'Observatory Desk'),
          createdAtMs: createdTs,
          updatedAtMs: updatedTs,
        };
      });

      loaded.sort(
        (a, b) =>
          b.publishDate.localeCompare(a.publishDate) || b.createdAtMs - a.createdAtMs
      );
      setPosts(loaded);

      // Deep link support for #blog-<id>
      if (typeof window !== 'undefined' && window.location.hash.startsWith('#blog-')) {
        const targetId = window.location.hash.replace('#blog-', '');
        const match = loaded.find((p) => p.id === targetId);
        if (match) {
          setActivePost(match);
        }
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, collectionPath);
      } catch (wrapped) {
        setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setLoadingPosts(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const todayStr = useMemo(() => getTodayDateString(), []);
  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );
  const postedToday = useMemo(
    () => publishedPosts.some((p) => p.publishDate === todayStr),
    [publishedPosts, todayStr]
  );
  const dailyStreak = useMemo(
    () => computeDailyStreak(posts, todayStr),
    [posts, todayStr]
  );

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      const catMatch = activeCategory === 'all' || post.category === activeCategory;
      const statusMatch = !isAdmin
        ? post.status === 'published'
        : statusFilter === 'all' || post.status === statusFilter;
      return catMatch && statusMatch;
    });
  }, [posts, activeCategory, isAdmin, statusFilter]);

  const resetForm = () => {
    setEditingPostId(null);
    setTitle('');
    setCategory('Astronomy');
    setPublishDate(getTodayDateString());
    setStatus('published');
    setAuthorName((user?.displayName || 'Observatory Desk').slice(0, LIMITS.authorNameMax));
    setCoverImage(HERO_ECLIPSE_IMAGE);
    setExcerpt('');
    setContent('');
    setFormError(null);
  };

  const openNewComposer = () => {
    resetForm();
    setComposerOpen(true);
  };

  const openEditComposer = (post: DailyBlogPost) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setCategory(post.category);
    setPublishDate(post.publishDate);
    setStatus(post.status);
    setAuthorName(post.authorName);
    setCoverImage(post.coverImage);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setFormError(null);
    setComposerOpen(true);
  };

  const applyTemplate = (tpl: (typeof DAILY_TEMPLATES)[number]) => {
    const d = publishDate || getTodayDateString();
    setCategory(tpl.category);
    if (!title.trim()) {
      setTitle(`${tpl.titlePrefix} ${d}`);
    }
    setExcerpt(tpl.excerpt);
    setContent(tpl.content);
    setFormError(null);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setComposerOpen(false);
    await signOut(auth);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    const cleanTitle = title.trim().slice(0, LIMITS.titleMax);
    const cleanExcerpt = excerpt.trim().slice(0, LIMITS.excerptMax);
    const cleanContent = content.trim().slice(0, LIMITS.contentMax);
    const cleanAuthor = authorName.trim().slice(0, LIMITS.authorNameMax) || 'Observatory Desk';
    const cleanCover = coverImage.trim().slice(0, LIMITS.coverImageMax);
    const cleanDate = publishDate.trim();

    if (cleanTitle.length < LIMITS.titleMin) {
      setFormError(`Title must be at least ${LIMITS.titleMin} characters.`);
      return;
    }
    if (cleanExcerpt.length < LIMITS.excerptMin) {
      setFormError(`Summary must be at least ${LIMITS.excerptMin} characters.`);
      return;
    }
    if (cleanContent.length < LIMITS.contentMin) {
      setFormError(`Article content must be at least ${LIMITS.contentMin} characters.`);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      setFormError('Publish date must use YYYY-MM-DD format.');
      return;
    }
    if (!isValidCoverUrl(cleanCover)) {
      setFormError('Cover image must be empty or start with https:// or /assets/.');
      return;
    }

    const cleanSlug = buildSlug(cleanTitle).slice(0, LIMITS.slugMax);
    const readTimeMinutes = computeReadMinutes(cleanContent);
    const targetId = editingPostId || `${cleanDate}-${cleanSlug.slice(0, 64)}-${Date.now().toString(36).slice(-4)}`;

    setSubmitting(true);
    setFormError(null);

    try {
      if (editingPostId) {
        const docPath = `blogPosts/${editingPostId}`;
        await updateDoc(doc(db, 'blogPosts', editingPostId), {
          title: cleanTitle,
          slug: cleanSlug,
          excerpt: cleanExcerpt,
          content: cleanContent,
          category,
          publishDate: cleanDate,
          coverImage: cleanCover,
          status,
          readTimeMinutes,
          authorName: cleanAuthor,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, docPath));
      } else {
        const docPath = `blogPosts/${targetId}`;
        await setDoc(doc(db, 'blogPosts', targetId), {
          title: cleanTitle,
          slug: cleanSlug,
          excerpt: cleanExcerpt,
          content: cleanContent,
          category,
          publishDate: cleanDate,
          coverImage: cleanCover,
          status,
          readTimeMinutes,
          authorId: user.uid,
          authorName: cleanAuthor,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, docPath));
      }

      setComposerOpen(false);
      resetForm();
      await loadPosts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save blog post.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!isAdmin) return;
    const docPath = `blogPosts/${postId}`;
    try {
      await deleteDoc(doc(db, 'blogPosts', postId));
      setConfirmDeleteId(null);
      if (activePost?.id === postId) {
        setActivePost(null);
      }
      await loadPosts();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      } catch (wrapped) {
        setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleCopyPermalink = async (post: DailyBlogPost) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#blog-${post.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(post.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section id="daily-blog" className="py-16 border-b border-slate-800/90">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header + Owner-Only Publish Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
              Daily Cosmic Dispatch · Astronomy Journal
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Daily Astronomy &amp; Skywatching Blog
            </h2>
            <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
              Daily observations, solar activity notes, and global timekeeping briefs from the Time of Universe observatory desk.
            </p>
          </div>

          {authReady && isAdmin && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={openNewComposer}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {postedToday ? 'Write Another Post' : "Write Today's Post"}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 bg-[#0B1221] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Private Owner Publisher Portal (only visible via #admin, #studio, or Shift+Alt+A) */}
        {adminPortalOpen && !isAdmin && (
          <div className="mb-8 p-5 bg-[#0B1221] border border-cyan-500/40 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                Owner Studio Access
              </p>
              <p className="text-sm text-slate-200 mt-1">
                {user
                  ? `Signed in as ${user.email}. Only the site owner can publish daily posts.`
                  : 'Sign in with your verified publisher Google account to compose and manage daily blog posts.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {!user ? (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In with Google
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAdminPortalOpen(false);
                  if (
                    typeof window !== 'undefined' &&
                    (window.location.hash === '#admin' || window.location.hash === '#studio')
                  ) {
                    window.history.replaceState(
                      null,
                      '',
                      window.location.pathname + window.location.search
                    );
                  }
                }}
                aria-label="Close owner login panel"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {authError && adminPortalOpen && (
          <div className="mb-6 p-3.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200">
            {authError}
          </div>
        )}

        {/* Daily Publishing Telemetry Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Today&apos;s Dispatch ({todayStr})</p>
              <p
                className={`text-base font-mono font-semibold mt-1 ${
                  postedToday ? 'text-cyan-300' : 'text-amber-300'
                }`}
              >
                {postedToday ? 'Published Today' : 'Pending Today'}
              </p>
            </div>
            <Calendar className={`w-5 h-5 ${postedToday ? 'text-cyan-400' : 'text-amber-400'}`} />
          </div>

          <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Publishing Streak</p>
              <p className="text-base font-mono font-semibold tabular-nums text-white mt-1">
                {dailyStreak} {dailyStreak === 1 ? 'Day' : 'Days'}
              </p>
            </div>
            <Flame className="w-5 h-5 text-amber-400" />
          </div>

          <div className="p-4 bg-[#0B1221] border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Published Posts</p>
              <p className="text-base font-mono font-semibold tabular-nums text-white mt-1">
                {publishedPosts.length}
              </p>
            </div>
            <Feather className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        {/* Category & Refresh Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...BLOG_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  activeCategory === cat
                    ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                    : 'bg-[#0B1221] text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Topics' : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <div className="flex items-center p-0.5 rounded-lg bg-[#0B1221] border border-slate-800">
                {(['all', 'published', 'draft'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md capitalize transition-colors ${
                      statusFilter === st
                        ? 'bg-slate-800 text-cyan-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => void loadPosts()}
              disabled={loadingPosts}
              aria-label="Refresh daily blog posts"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 bg-[#0B1221] hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPosts ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Daily Post Composer (Admin Only) */}
        {isAdmin && composerOpen && (
          <form
            onSubmit={handleSavePost}
            className="mb-10 bg-[#0B1221] border border-cyan-500/40 rounded-xl p-6 md:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-800">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  {editingPostId ? 'Edit Dispatch' : 'New Daily Cosmic Dispatch'}
                </p>
                <h3 className="text-lg font-semibold text-white mt-0.5">
                  {editingPostId ? 'Update Blog Article' : 'Publish Today’s Cosmic Blog Post'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close composer"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Daily Prompt Templates */}
            {!editingPostId && (
              <div className="mb-5">
                <p className="text-xs text-slate-400 mb-2">
                  Quick Daily Templates (prefill in 1 click, then customize):
                </p>
                <div className="flex flex-wrap gap-2">
                  {DAILY_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="px-3 py-1.5 text-xs font-medium text-cyan-200 bg-[#070C18] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Headline ({title.length}/{LIMITS.titleMax})
                </label>
                <input
                  type="text"
                  required
                  minLength={LIMITS.titleMin}
                  maxLength={LIMITS.titleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Orion Nebula & Jupiter Conjunction Over US Skies"
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BlogCategory)}
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                >
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    required
                    value={publishDate}
                    onChange={(e) => setPublishDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Visibility
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BlogStatus)}
                    className="w-full px-3 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Private)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Author Name
                </label>
                <input
                  type="text"
                  required
                  minLength={LIMITS.authorNameMin}
                  maxLength={LIMITS.authorNameMax}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Cover Image Preset or HTTPS URL
                </label>
                <div className="flex gap-2">
                  <select
                    value={
                      COVER_PRESETS.some((p) => p.url === coverImage) ? coverImage : '__custom__'
                    }
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        setCoverImage(e.target.value);
                      }
                    }}
                    className="px-2.5 py-2.5 text-xs text-slate-200 bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                  >
                    {COVER_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                    <option value="__custom__">Custom URL</option>
                  </select>
                  <input
                    type="text"
                    maxLength={LIMITS.coverImageMax}
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://... or /src/assets/..."
                    className="flex-1 px-3 py-2.5 text-xs font-mono text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Summary ({excerpt.length}/{LIMITS.excerptMax})
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={LIMITS.excerptMin}
                  maxLength={LIMITS.excerptMax}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A concise 1-2 sentence summary shown on the blog feed..."
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Article Body ({content.length}/{LIMITS.contentMax} chars · Separate paragraphs with blank lines)
                </label>
                <textarea
                  rows={7}
                  required
                  minLength={LIMITS.contentMin}
                  maxLength={LIMITS.contentMax}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your daily astronomy or timekeeping observations..."
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070C18] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-400 leading-relaxed"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/40 rounded-lg px-3.5 py-2.5 mb-4">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-60 rounded-lg transition-colors"
              >
                <Feather className="w-3.5 h-3.5" />
                {submitting
                  ? 'Saving...'
                  : editingPostId
                    ? 'Update Post'
                    : status === 'published'
                      ? 'Publish Daily Post'
                      : 'Save Draft'}
              </button>
            </div>
          </form>
        )}

        {/* Blog Feed Grid */}
        {loadingPosts ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-[#0B1221] border border-slate-800 rounded-xl p-6 h-64 animate-pulse"
              />
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="bg-[#0B1221] border border-slate-800 rounded-xl p-8 md:p-10 text-center">
            <BookOpen className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white">No Daily Dispatches Yet</h3>
            <p className="text-sm text-slate-400 mt-1.5 max-w-md mx-auto">
              {isAdmin
                ? 'Your daily cosmic blog is connected and ready. Click "Write Today\'s Post" above to publish your first entry.'
                : 'Daily astronomy dispatches published by the observatory team will appear here automatically.'}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={openNewComposer}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Publish First Daily Post
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className="bg-[#0B1221] border border-slate-800 hover:border-slate-700 rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                {post.coverImage && (
                  <div className="aspect-[16/9] bg-slate-950 overflow-hidden border-b border-slate-800">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-2.5">
                      <span className="font-mono text-cyan-300">{post.category}</span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {post.publishDate}
                        {post.status === 'draft' && (
                          <span className="ml-2 text-amber-300">[Draft]</span>
                        )}
                      </span>
                    </div>

                    <h3 className="text-lg font-display font-semibold text-white leading-snug mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 mt-5 border-t border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                    >
                      Read Dispatch ({post.readTimeMinutes}m)
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    {isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditComposer(post)}
                          aria-label={`Edit ${post.title}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteId === post.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post.id)}
                            className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 hover:bg-red-500 rounded transition-colors"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post.id)}
                            aria-label={`Delete ${post.title}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full Blog Post Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="daily-blog-reader-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActivePost(null);
            }
          }}
        >
          <div className="bg-[#0B1221] border border-slate-700 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl text-slate-100">
            <div className="sticky top-0 bg-[#0B1221]/95 border-b border-slate-800 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <span className="text-cyan-300">{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activePost.publishDate}</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.readTimeMinutes} min read</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyPermalink(activePost)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 rounded-lg transition-colors"
                >
                  {copiedId === activePost.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-cyan-300" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      Share
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close blog post"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 md:p-8">
              <h2
                id="daily-blog-reader-title"
                className="text-2xl md:text-3xl font-display font-semibold text-white leading-tight mb-2"
              >
                {activePost.title}
              </h2>
              <p className="text-xs font-mono text-slate-400 mb-4">
                By {activePost.authorName}
              </p>
              <p className="text-base text-slate-300 leading-relaxed mb-6">{activePost.excerpt}</p>

              {activePost.coverImage && (
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-950 border border-slate-800 mb-6">
                  <img
                    src={activePost.coverImage}
                    alt={activePost.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-4 text-[15px] text-slate-300 leading-[1.75] max-w-prose">
                {activePost.content
                  .split(/\n{2,}/)
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'first-letter:text-4xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-cyan-300'
                          : undefined
                      }
                    >
                      {para}
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
