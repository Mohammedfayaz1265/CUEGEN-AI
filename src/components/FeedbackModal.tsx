import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  MessageSquare,
  Send,
  ThumbsUp,
  Sparkles,
  Heart,
  ShieldCheck,
  CheckCircle2,
  User,
  UserCheck,
  RefreshCw,
  Clock,
  Flame,
  Filter,
} from 'lucide-react';
import { UserFeedback, UserProfile } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';
import {
  saveFeedbackToFirestore,
  fetchFeedbacksFromFirestore,
  subscribeToFeedbacks,
  likeFeedbackInFirestore,
} from '../lib/firebase';

interface FeedbackModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  onOpenAuth?: () => void;
}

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
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  } catch {
    return 'Recently';
  }
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  isDark,
  onClose,
  user,
  onShowToast,
  onOpenAuth,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [experience, setExperience] = useState<string>('');
  const [improvements, setImprovements] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [filterRating, setFilterRating] = useState<'all' | '5' | 'requests'>('all');
  const [likedIds, setLikedIds] = useState<{ [key: string]: boolean }>({});

  const fetchFeedbacks = async () => {
    setIsLoading(true);
    try {
      const cloudData = await fetchFeedbacksFromFirestore();
      if (cloudData.length > 0) {
        setFeedbacks(cloudData);
        return;
      }
      const res = await fetch('/api/feedbacks');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setFeedbacks(data);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch feedbacks:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchFeedbacks();
      const unsubscribe = subscribeToFeedbacks((liveItems) => {
        if (liveItems && liveItems.length > 0) {
          setFeedbacks(liveItems);
        }
      });
      return () => unsubscribe();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!experience.trim()) {
      onShowToast('Please share your thoughts or experience.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const authorName = isAnonymous || !user ? 'Anonymous Creator' : user.name;
      const feedbackId = 'fb-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
      const userEmail = isAnonymous || !user ? 'anonymous@cuegen.ai' : user.email;

      const newFb: UserFeedback = {
        id: feedbackId,
        userName: authorName,
        userEmail: userEmail || '',
        rating,
        experience: experience.trim(),
        improvementsRequested: improvements.trim() || '',
        timestamp: new Date().toISOString(),
        likesCount: 1,
      };

      // 1. Direct Cloud Firestore save (Guarantees lifetime persistence across all deploys)
      await saveFeedbackToFirestore(newFb);

      // 2. Server API sync
      const payload = {
        id: feedbackId,
        userName: authorName,
        userEmail: userEmail,
        rating,
        experience: experience.trim(),
        improvementsRequested: improvements.trim() || undefined,
        isVerifiedUser: !!user && !isAnonymous,
      };

      const res = await fetch('/api/feedbacks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.feedbacks && Array.isArray(data.feedbacks)) {
        setFeedbacks(data.feedbacks);
      } else {
        fetchFeedbacks();
      }

      setExperience('');
      setImprovements('');
      onShowToast('Feedback published to community wall!', 'success');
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

  const filteredFeedbacks = feedbacks.filter((f) => {
    if (filterRating === '5') return f.rating === 5;
    if (filterRating === 'requests') return !!f.improvementsRequested && f.improvementsRequested.trim().length > 0;
    return true;
  });

  const avgRating = feedbacks.length
    ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
    : '5.0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div
        className={`w-full max-w-4xl max-h-[90vh] flex flex-col p-6 sm:p-8 rounded-3xl ${getNeumorphicCardStyle(
          isDark,
          false
        )} relative overflow-hidden`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
            isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-black hover:bg-slate-200'
          }`}
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6 pr-8">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white mb-2 shadow-md">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h3 className={`font-heading font-black text-2xl sm:text-3xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Community Feedback & Review Board
          </h3>
          <p className={`text-xs sm:text-sm mt-1 max-w-xl mx-auto ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
            Share your experience compiling AI prompts. Your review is stored securely in Firestore and shared in real time with the creator community.
          </p>

          {/* Rating Summary Bar */}
          <div className="mt-3 flex items-center justify-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <strong>{avgRating}</strong> / 5.0 Average
            </span>
            <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>•</span>
            <span className="text-emerald-400 font-bold">
              {feedbacks.length} Total Verified Reviews
            </span>
          </div>
        </div>

        {/* Modal Body: Split Layout (Submit Form & Community Feed) */}
        <div className="flex-1 overflow-y-auto pr-1 grid md:grid-cols-12 gap-6 custom-scrollbar">
          {/* Left Column: Submit Review Form (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#151922] border-slate-750' : 'bg-white border-slate-200 shadow-sm'}`}>
              <h4 className={`font-heading font-bold text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>Write Your Review</span>
              </h4>

              <form onSubmit={handleSubmitFeedback} className="space-y-3.5">
                {/* 5-Star Interactive Rating */}
                <div>
                  <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-125 focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            (hoverRating || rating) >= star
                              ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                              : isDark
                              ? 'text-slate-600'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-amber-400 font-mono">
                      {rating} / 5 Stars
                    </span>
                  </div>
                </div>

                {/* Experience Text */}
                <div>
                  <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                    Your Experience
                  </label>
                  <textarea
                    rows={3}
                    placeholder="How did CUEGEN AI help optimize your workflow across LLMs or image generators?"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className={`w-full p-2.5 text-xs ${getNeumorphicInsetStyle(isDark)}`}
                  />
                </div>

                {/* Feature Requests / Improvements */}
                <div>
                  <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                    Feature Request / Suggestions (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Add Cursor IDE template or FLUX v2 syntax..."
                    value={improvements}
                    onChange={(e) => setImprovements(e.target.value)}
                    className={`w-full px-3 py-2 text-xs ${getNeumorphicInsetStyle(isDark)}`}
                  />
                </div>

                {/* Anonymous Toggle or User info */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className={`flex items-center gap-2 cursor-pointer ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-slate-700 text-blue-600 focus:ring-0"
                    />
                    <span>Post anonymously</span>
                  </label>
                  {!user && onOpenAuth && (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="text-blue-400 hover:underline text-[11px]"
                    >
                      Login to verify
                    </button>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all bg-blue-600 hover:bg-blue-500 text-white shadow-md active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Publishing...' : 'Publish Feedback'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Live Community Feedback Wall (7 cols) */}
          <div className="md:col-span-7 flex flex-col space-y-3">
            {/* Filter Bar */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/20">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setFilterRating('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filterRating === 'all'
                      ? 'bg-blue-600 text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  All ({feedbacks.length})
                </button>
                <button
                  onClick={() => setFilterRating('5')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filterRating === '5'
                      ? 'bg-blue-600 text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  5-Star
                </button>
                <button
                  onClick={() => setFilterRating('requests')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filterRating === 'requests'
                      ? 'bg-blue-600 text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  Feature Requests
                </button>
              </div>

              <button
                onClick={fetchFeedbacks}
                className="p-1.5 text-slate-400 hover:text-white transition-colors"
                title="Refresh reviews"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Feedbacks List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {filteredFeedbacks.length > 0 ? (
                filteredFeedbacks.map((f) => (
                  <div
                    key={f.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDark ? 'bg-[#151922] border-slate-750' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-black">
                          {f.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            <span>{f.userName}</span>
                            {f.isVerifiedUser && (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            )}
                          </p>
                          <p className={`text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                            {formatRelativeTime(f.timestamp)}
                          </p>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < f.rating ? 'fill-amber-400 text-amber-400' : isDark ? 'text-slate-600' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className={`text-xs leading-relaxed mb-2 ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
                      "{f.experience}"
                    </p>

                    {f.improvementsRequested && (
                      <div className={`p-2 rounded-xl text-[11px] font-mono mb-2 border ${
                        isDark ? 'bg-[#10131a] text-purple-200 border-purple-500/40' : 'bg-purple-50 text-purple-700 border-purple-200'
                      }`}>
                        <strong className="text-purple-400">Requested:</strong> {f.improvementsRequested}
                      </div>
                    )}

                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => handleLike(f.id)}
                        className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                          likedIds[f.id]
                            ? 'text-rose-500'
                            : isDark ? 'text-slate-300 hover:text-rose-400' : 'text-slate-400 hover:text-rose-400'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${likedIds[f.id] ? 'fill-rose-500 text-rose-500' : ''}`}
                        />
                        <span>{f.likesCount || 0}</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={`p-6 text-center text-xs italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No reviews match the selected filter. Be the first to share!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
