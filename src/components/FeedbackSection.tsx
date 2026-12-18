import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  MessageSquare,
  Send,
  ThumbsUp,
  Sparkles,
  Heart,
  Filter,
  ShieldCheck,
  CheckCircle2,
  User,
  UserCheck,
  Database,
  RefreshCw,
  Clock,
  Flame,
} from 'lucide-react';
import { UserFeedback, UserProfile } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';
import {
  saveFeedbackToFirestore,
  fetchFeedbacksFromFirestore,
  subscribeToFeedbacks,
  likeFeedbackInFirestore,
} from '../lib/firebase';

interface FeedbackSectionProps {
  isDark: boolean;
  user: UserProfile | null;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  onOpenAuth?: () => void;
}

// Helper to format relative time
function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 45) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Recently';
  }
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  isDark,
  user,
  onShowToast,
  onOpenAuth,
}) => {
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [experience, setExperience] = useState<string>('');
  const [improvements, setImprovements] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [filterRating, setFilterRating] = useState<'all' | '5' | 'requests'>('all');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Sync user info into form inputs
  useEffect(() => {
    if (user) {
      setUserName(user.name);
      setUserEmail(user.email);
      setIsAnonymous(false);
    } else {
      setIsAnonymous(true);
    }
  }, [user]);

  // Fetch feedbacks from Cloud Firestore & API
  const fetchFeedbacks = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      // First attempt to read persistent Firestore records
      const firestoreItems = await fetchFeedbacksFromFirestore();
      if (firestoreItems.length > 0) {
        setFeedbacks(firestoreItems);
        setLastSyncTime(new Date());
        localStorage.setItem('cuegen_public_feedbacks', JSON.stringify(firestoreItems));
        return;
      }

      // Fallback to Express backend
      const res = await fetch('/api/feedbacks');
      if (res.ok) {
        const data: UserFeedback[] = await res.json();
        setFeedbacks(data);
        setLastSyncTime(new Date());
        localStorage.setItem('cuegen_public_feedbacks', JSON.stringify(data));
      } else {
        const saved = localStorage.getItem('cuegen_public_feedbacks');
        if (saved) setFeedbacks(JSON.parse(saved));
      }
    } catch {
      const saved = localStorage.getItem('cuegen_public_feedbacks');
      if (saved) setFeedbacks(JSON.parse(saved));
    } finally {
      if (!silent) {
        setTimeout(() => setIsRefreshing(false), 400);
      }
    }
  }, []);

  // Initial fetch, real-time Firestore listener, and interval polling
  useEffect(() => {
    fetchFeedbacks(false);

    // Real-time Cloud Firestore subscription for zero data-loss across publishing
    const unsubscribe = subscribeToFeedbacks((liveFeedbacks) => {
      if (liveFeedbacks && liveFeedbacks.length > 0) {
        setFeedbacks(liveFeedbacks);
        setLastSyncTime(new Date());
        localStorage.setItem('cuegen_public_feedbacks', JSON.stringify(liveFeedbacks));
      }
    });

    // Poll every 8 seconds as additional fallback
    const interval = setInterval(() => {
      fetchFeedbacks(true);
    }, 8000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [fetchFeedbacks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!experience.trim()) {
      onShowToast('Please share how your experience was using CUEGEN AI.', 'error');
      return;
    }

    const postName = user ? (isAnonymous ? 'Anonymous User' : user.name) : 'Anonymous User';
    const postEmail = user ? (isAnonymous ? 'anonymous@cuegen.ai' : user.email) : 'guest@cuegen.ai';
    const feedbackId = 'fb-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

    const newFeedbackObj: UserFeedback = {
      id: feedbackId,
      userName: postName,
      userEmail: postEmail,
      rating,
      experience: experience.trim(),
      improvementsRequested: improvements ? improvements.trim() : '',
      timestamp: new Date().toISOString(),
      likesCount: 1,
    };

    setIsSubmitting(true);
    try {
      // 1. Persist directly to Cloud Firestore (Guaranteed to never be erased on publish)
      await saveFeedbackToFirestore(newFeedbackObj);

      // 2. Submit to server API
      const res = await fetch('/api/feedbacks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: feedbackId,
          userName: postName,
          userEmail: postEmail,
          rating,
          experience,
          improvementsRequested: improvements,
        }),
      });

      const data = await res.json();
      if (data.feedbacks && Array.isArray(data.feedbacks)) {
        setFeedbacks(data.feedbacks);
        localStorage.setItem('cuegen_public_feedbacks', JSON.stringify(data.feedbacks));
      } else {
        fetchFeedbacks(false);
      }

      setExperience('');
      setImprovements('');
      setLastSyncTime(new Date());

      onShowToast(
        isAnonymous
          ? 'Feedback published in real time to the community wall!'
          : `Feedback published in real time under ${user?.name}!`,
        'success'
      );
    } catch (err: any) {
      onShowToast(err.message || 'Error submitting feedback.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (id: string) => {
    if (likedIds[id]) return;
    setLikedIds((prev) => ({ ...prev, [id]: true }));
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === id ? { ...f, likesCount: (f.likesCount || 0) + 1 } : f))
    );

    try {
      await likeFeedbackInFirestore(id);
      await fetch(`/api/feedbacks/${id}/like`, { method: 'POST' });
    } catch {
      // ignore
    }
  };

  // Filter feedbacks
  const filteredFeedbacks = feedbacks.filter((f) => {
    if (filterRating === '5') return f.rating === 5;
    if (filterRating === 'requests') return !!f.improvementsRequested && f.improvementsRequested.trim().length > 0;
    return true;
  });

  const avgRating = feedbacks.length
    ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
    : '5.0';

  const fiveStarCount = feedbacks.filter((f) => f.rating === 5).length;
  const requestsCount = feedbacks.filter((f) => !!f.improvementsRequested && f.improvementsRequested.trim()).length;

  return (
    <div className="w-full max-w-5xl mx-auto mt-12 space-y-10 animate-fadeIn" id="feedback-section">
      {/* Section Header Card */}
      <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative overflow-hidden`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-700/20">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                Community Experience & Feedback
              </span>

              {/* Studio Storage Real-Time Indicator */}
              <div className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <Database className="w-3 h-3 text-emerald-400" />
                <span>Studio Storage • Real-Time Database</span>
              </div>
            </div>

            <h3 className={`font-heading font-black text-2xl sm:text-3xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
              How Was Your CUEGEN Experience?
            </h3>
            <p className={`text-xs sm:text-sm mt-1.5 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
              Submit your ratings and suggestions. All user reviews are saved directly to Studio Storage and displayed live on this community board.
            </p>
          </div>

          {/* Stats Badge */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-blue-500/20 flex-shrink-0">
            <div className="text-center px-2">
              <div className="flex items-center gap-1 justify-center text-amber-400 text-xl font-black font-heading">
                <span>{avgRating}</span>
                <Star className="w-5 h-5 fill-amber-400" />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>Avg Rating</span>
            </div>
            <div className="h-8 w-px bg-slate-700/30" />
            <div className="text-center px-2">
              <div className="text-xl font-black font-heading text-blue-400">
                {feedbacks.length}
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>Live Feedbacks</span>
            </div>
          </div>
        </div>

        {/* Feedback Submission Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Rating Selection */}
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Rate Your CUEGEN AI Experience *
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const isSelected = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform transform hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                        isSelected
                          ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                          : isDark
                          ? 'text-slate-600'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-amber-400 font-mono">
                {rating === 5 && '★★★★★ Exceptional'}
                {rating === 4 && '★★★★ Great Experience'}
                {rating === 3 && '★★★ Good'}
                {rating === 2 && '★★ Needs Improvement'}
                {rating === 1 && '★ Poor'}
              </span>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Field 1: Experience */}
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                1. How was your experience using CUEGEN AI? *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Tell us what you loved about CUEGEN, intent generation quality, or prompt speed..."
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={`w-full p-3 text-xs rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
                  isDark
                    ? 'bg-[#12161e] text-slate-100 border-slate-700 placeholder-slate-400'
                    : 'bg-white text-slate-800 border-slate-300 placeholder-slate-400'
                }`}
              />
            </div>

            {/* Field 2: Changes / Updates Required */}
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                2. Are any changes or updates required? (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Suggest new features, additional AI platforms, UI enhancements, or tools you want..."
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                className={`w-full p-3 text-xs rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
                  isDark
                    ? 'bg-[#12161e] text-slate-100 border-slate-700 placeholder-slate-400'
                    : 'bg-white text-slate-800 border-slate-300 placeholder-slate-400'
                }`}
              />
            </div>
          </div>

          {/* Anonymous Toggle / Info Line */}
          {user ? (
            <div className={`p-4 rounded-xl border space-y-2 ${
              isDark ? 'bg-[#12161f] border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <label className={`block text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                Public Attribution Preference
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="radio"
                    name="attribution"
                    checked={!isAnonymous}
                    onChange={() => setIsAnonymous(false)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    Mention my name publicly as <span className="text-blue-400 font-bold">{user.name}</span>
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="radio"
                    name="attribution"
                    checked={isAnonymous}
                    onChange={() => setIsAnonymous(true)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                    Post feedback anonymously (Hide my identity)
                  </span>
                </label>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400 flex items-center gap-1 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Guest Mode: Feedback is submitted and displayed in <strong>real time</strong> on the community wall.
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-mono text-slate-400">
              {user ? (isAnonymous ? 'Posting as Anonymous' : `Posting publicly as ${user.name}`) : 'Guest Submission'}
            </span>

            <button
              type="submit"
              disabled={isSubmitting || !experience.trim()}
              className={getNeumorphicButtonStyle(isDark, 'accent')}
            >
              {isSubmitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-white" />
                  <span>Saving to Studio Storage...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-white" />
                  <span>{isAnonymous ? 'Submit Anonymous Feedback' : `Publish Feedback as ${user?.name}`}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Community Feedback Wall */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h4 className={`font-heading font-black text-xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Real-Time Community Wall
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              {filteredFeedbacks.length} Live Reviews
            </span>
          </div>

          {/* Controls: Refresh + Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => fetchFeedbacks(false)}
              disabled={isRefreshing}
              className={`p-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                isDark
                  ? 'bg-[#171b22] text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
              title="Refresh feedbacks from Studio Storage"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-[11px]">Refresh</span>
            </button>

            <div className="h-4 w-px bg-slate-700/30 mx-1 hidden sm:block" />

            <Filter className={`w-3.5 h-3.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />
            {(
              [
                { id: 'all', label: `All (${feedbacks.length})` },
                { id: '5', label: `5★ (${fiveStarCount})` },
                { id: 'requests', label: `Requests (${requestsCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterRating(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  filterRating === tab.id
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : isDark
                    ? 'bg-[#171b22] text-slate-200 border-slate-700 hover:text-white'
                    : 'bg-white text-slate-600 border-slate-300 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Feedbacks Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {filteredFeedbacks.length === 0 ? (
            <div className={`col-span-full p-10 text-center rounded-2xl border ${
              isDark ? 'bg-[#151921] border-slate-750 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}>
              <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
              <p className="font-semibold text-sm">No feedback matching this filter yet.</p>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Submit your thoughts above to be the first!</p>
            </div>
          ) : (
            filteredFeedbacks.map((item) => (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all ${getNeumorphicCardStyle(isDark, false)} flex flex-col justify-between space-y-3 relative group hover:border-blue-500/40`}
              >
                {/* Header */}
                <div>
                  <div className="flex items-center justify-between mb-2 pb-2.5 border-b border-slate-700/20">
                    <div className="flex items-center gap-2.5">
                      {item.userName && item.userName !== 'Anonymous User' && item.userName !== 'Anonymous Creator' ? (
                        <>
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white text-xs font-black shadow-sm flex-shrink-0">
                            {item.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h5 className={`font-bold text-xs flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              <span>{item.userName}</span>
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" title="Verified Community Reviewer" />
                            </h5>
                            <div className={`flex items-center gap-1 text-[10px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                              <Clock className={`w-2.5 h-2.5 ${isDark ? 'text-slate-300' : 'text-slate-400'}`} />
                              <span>{formatRelativeTime(item.timestamp)}</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-700 flex items-center justify-center text-white text-xs font-black shadow-sm flex-shrink-0">
                            <UserCheck className="w-4 h-4 text-emerald-200" />
                          </div>
                          <div>
                            <h5 className={`font-bold text-xs flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              <span>Anonymous User</span>
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                Anonymous
                              </span>
                            </h5>
                            <div className={`flex items-center gap-1 text-[10px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                              <Clock className={`w-2.5 h-2.5 ${isDark ? 'text-slate-300' : 'text-slate-400'}`} />
                              <span>{formatRelativeTime(item.timestamp)}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Star Display */}
                    <div className="flex items-center gap-0.5 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3 h-3 ${
                            s <= item.rating ? 'fill-amber-400 text-amber-400' : isDark ? 'text-slate-600' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Experience Comment */}
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
                    "{item.experience}"
                  </p>

                  {/* Requested Improvements Badge */}
                  {item.improvementsRequested && item.improvementsRequested.trim() && (
                    <div className={`mt-3 p-3 rounded-xl border text-[11px] ${
                      isDark ? 'bg-purple-950/30 text-purple-200 border-purple-700/50' : 'bg-purple-50 text-purple-900 border-purple-200'
                    }`}>
                      <strong className="block text-[10px] uppercase tracking-wider font-bold text-purple-400 mb-0.5 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-purple-400" />
                        Requested Feature / Update:
                      </strong>
                      <span>{item.improvementsRequested}</span>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-700/10">
                  <div className={`flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    <Database className="w-3 h-3 text-emerald-400" />
                    <span>Saved in Studio Storage</span>
                  </div>

                  <button
                    onClick={() => handleLike(item.id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                      likedIds[item.id]
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : isDark
                        ? 'bg-[#151921] text-slate-200 border-slate-700 hover:text-white hover:border-slate-500'
                        : 'bg-slate-100 text-slate-600 border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <ThumbsUp className={`w-3 h-3 ${likedIds[item.id] ? 'fill-rose-400 text-rose-400' : ''}`} />
                    <span>{item.likesCount || 1} Helpful</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
