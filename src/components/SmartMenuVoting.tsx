'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Vote, 
  Utensils, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Flame, 
  ThumbsUp, 
  Plus, 
  X, 
  TrendingUp, 
  AlertCircle, 
  Award,
  ChevronRight,
  Send
} from 'lucide-react';
import { MealType, DayOfWeek, MenuPoll } from '@/types';

export function SmartMenuVoting() {
  const { 
    currentUser, 
    menuPolls, 
    voteMenuOption, 
    dishSuggestions, 
    suggestDish, 
    upvoteDishSuggestion,
    weeklyMenu 
  } = useApp();

  const [selectedMealSlot, setSelectedMealSlot] = useState<'all' | MealType>('all');
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [suggestForm, setSuggestForm] = useState({
    dishName: '',
    mealType: 'dinner' as MealType,
    dietTags: 'High Protein, Student Favorite',
    reason: ''
  });
  const [suggestSuccess, setSuggestSuccess] = useState(false);

  // Live Countdown State
  const [countdown, setCountdown] = useState({ hours: 4, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleVote = (pollId: string, optionId: string) => {
    voteMenuOption(pollId, optionId, currentUser.id);
  };

  const handleSuggestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestForm.dishName.trim()) return;

    suggestDish({
      studentId: currentUser.id,
      studentName: currentUser.name,
      roomNumber: currentUser.roomNumber || '101',
      dishName: suggestForm.dishName.trim(),
      mealType: suggestForm.mealType,
      dietTags: suggestForm.dietTags.split(',').map(t => t.trim()).filter(Boolean),
      reason: suggestForm.reason.trim() || 'Resident favorite request.'
    });

    setSuggestSuccess(true);
    setTimeout(() => {
      setSuggestSuccess(false);
      setShowSuggestModal(false);
      setSuggestForm({ dishName: '', mealType: 'dinner', dietTags: 'High Protein, Student Favorite', reason: '' });
    }, 1500);
  };

  const filteredPolls = menuPolls.filter(p => 
    selectedMealSlot === 'all' ? true : p.mealType === selectedMealSlot
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden p-6 space-y-6">
      {/* Header & Live Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl">
            <Vote className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Smart Student Food Menu Voting System
              <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Democratic Choice
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Vote for upcoming meal options. The majority pick is automatically adopted by the Mess Incharge & AI into the weekly diet plan.
            </p>
          </div>
        </div>

        {/* Live Countdown & Actions */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <div className="bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 shadow-xs">
            <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="text-slate-300">Polls Lock In:</span>
            <span className="font-mono font-bold text-amber-300">
              {String(countdown.hours).padStart(2, '0')}h {String(countdown.minutes).padStart(2, '0')}m {String(countdown.seconds).padStart(2, '0')}s
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSuggestModal(true)}
            className="text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Suggest Dish
          </button>
        </div>
      </div>

      {/* Meal Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 font-medium text-[11px] mr-1">Meal Slot:</span>
        {(['all', 'breakfast', 'lunch', 'snacks', 'dinner'] as const).map(slot => (
          <button
            key={slot}
            type="button"
            onClick={() => setSelectedMealSlot(slot)}
            className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition ${
              selectedMealSlot === slot
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
            }`}
          >
            {slot === 'all' ? 'All Meals' : slot}
          </button>
        ))}
      </div>

      {/* Active Voting Poll Cards */}
      <div className="space-y-5">
        {filteredPolls.map(poll => {
          const hasVoted = poll.votedUserIds.includes(currentUser.id);
          const totalVotes = poll.options.reduce((sum, o) => sum + o.votesCount, 0) || 1;

          return (
            <div key={poll.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {poll.day} • {poll.mealType.toUpperCase()}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {totalVotes} Total Student Votes Cast
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{poll.pollTitle}</h4>
                  <p className="text-xs text-slate-500">{poll.description}</p>
                </div>

                {hasVoted ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-center">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Your Vote Cast (1-Vote Lock)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full self-start sm:self-center">
                    <AlertCircle className="w-3.5 h-3.5" /> 1 Vote Remaining
                  </span>
                )}
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {poll.options.map(option => {
                  const isMyPick = option.voters?.includes(currentUser.id);
                  const votePercentage = Math.round((option.votesCount / totalVotes) * 100);

                  return (
                    <div 
                      key={option.id}
                      className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                        isMyPick 
                          ? 'border-emerald-500 bg-emerald-50/40 shadow-xs ring-2 ring-emerald-500/20' 
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-slate-900 text-xs leading-snug">
                            {option.dishName}
                          </h5>
                          {isMyPick && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                              Selected
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {option.description}
                        </p>

                        {/* Nutrition & Diet Badges */}
                        <div className="flex items-center gap-2 text-[10px] text-slate-600 font-medium flex-wrap pt-1">
                          <span className="flex items-center gap-0.5 text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded">
                            <Flame className="w-3 h-3" /> {option.calories} kcal
                          </span>
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                            {option.protein} Protein
                          </span>
                          {option.dietTags.slice(0, 2).map((tag, i) => (
                            <span key={i} className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Vote Progress & Action */}
                      <div className="pt-3 border-t border-slate-100 mt-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{option.votesCount} votes</span>
                          <span className="font-bold text-indigo-600">{votePercentage}%</span>
                        </div>

                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              isMyPick ? 'bg-emerald-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${votePercentage}%` }}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleVote(poll.id, option.id)}
                          disabled={hasVoted}
                          className={`w-full text-xs font-semibold py-1.5 px-3 rounded-lg transition mt-1 ${
                            isMyPick 
                              ? 'bg-emerald-600 text-white cursor-default'
                              : hasVoted 
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-200'
                          }`}
                        >
                          {isMyPick ? '✓ Voted Choice' : hasVoted ? 'Locked' : 'Vote for this Dish'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Student Dish Suggestions Leaderboard */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Resident Dish Suggestions Leaderboard ({dishSuggestions.length})
            </h4>
            <p className="text-[11px] text-slate-500">
              Upvote resident suggestions. Top 2 monthly suggestions are added as official candidates in next week&apos;s poll.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSuggestModal(true)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Suggest New Dish
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {dishSuggestions.map(sug => {
            const hasUpvoted = sug.upvoters.includes(currentUser.id);

            return (
              <div key={sug.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-bold text-slate-900 leading-snug">{sug.dishName}</span>
                    <span className="text-[10px] font-semibold uppercase bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded shrink-0">
                      {sug.mealType}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 italic">&ldquo;{sug.reason}&rdquo;</p>
                  <p className="text-[10px] text-slate-400 mt-1">Suggested by {sug.studentName} (Room {sug.roomNumber})</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                  <span className="font-bold text-indigo-700 text-xs">{sug.votesCount} Upvotes</span>
                  <button
                    type="button"
                    onClick={() => upvoteDishSuggestion(sug.id, currentUser.id)}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition ${
                      hasUpvoted
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <ThumbsUp className={`w-3 h-3 ${hasUpvoted ? 'fill-white' : ''}`} />
                    {hasUpvoted ? 'Upvoted' : 'Upvote'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Suggest Dish Modal */}
      {showSuggestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-indigo-600" />
                Suggest a New Hostel Dish
              </h4>
              <button 
                type="button" 
                onClick={() => setShowSuggestModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {suggestSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <h5 className="text-xs font-bold text-emerald-900">Suggestion Submitted!</h5>
                <p className="text-[11px] text-emerald-700">Your dish idea has been posted to the resident leaderboard.</p>
              </div>
            ) : (
              <form onSubmit={handleSuggestSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Dish Name:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kadai Paneer with Butter Kulcha"
                    value={suggestForm.dishName}
                    onChange={e => setSuggestForm({ ...suggestForm, dishName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target Meal:</label>
                    <select
                      value={suggestForm.mealType}
                      onChange={e => setSuggestForm({ ...suggestForm, mealType: e.target.value as MealType })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="snacks">Snacks</option>
                      <option value="dinner">Dinner</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Diet Tags:</label>
                    <input
                      type="text"
                      placeholder="e.g. High Protein, Veg"
                      value={suggestForm.dietTags}
                      onChange={e => setSuggestForm({ ...suggestForm, dietTags: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Why should we add this? (Reason):</label>
                  <textarea
                    rows={2}
                    placeholder="Explain why students would love this meal..."
                    value={suggestForm.reason}
                    onChange={e => setSuggestForm({ ...suggestForm, reason: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSuggestModal(false)}
                    className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-2xs"
                  >
                    Post Suggestion
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
