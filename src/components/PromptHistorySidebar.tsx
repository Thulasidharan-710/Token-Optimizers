/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Pin, 
  Star, 
  Archive, 
  Trash2, 
  Copy, 
  Edit, 
  Plus, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  History, 
  Sparkles, 
  RefreshCw,
  FileText,
  Layers,
  Clock,
  Eye,
  Settings,
  X,
  FileDown,
  Inbox
} from "lucide-react";
import { auth, db } from "../firebase";
import { 
  loadPromptHistoryPage, 
  updatePromptHistory, 
  deletePromptHistory, 
  getPromptHistoryCount,
  savePromptHistory
} from "../utils/firebaseService";

interface SidebarProps {
  isLoggedIn: boolean;
  currentUser: any;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLoadHistoryItem: (item: any) => void;
  onCompareVersions?: (original: string, optimized: string, metrics: any) => void;
  activeItemId?: string;
  triggerRefreshTrigger: number;
}

export default function PromptHistorySidebar({
  isLoggedIn,
  currentUser,
  isOpen,
  setIsOpen,
  onLoadHistoryItem,
  onCompareVersions,
  activeItemId,
  triggerRefreshTrigger
}: SidebarProps) {
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastVisibleDoc, setLastVisibleDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  
  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedModelFilter, setSelectedModelFilter] = useState<string>("all");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<string>("all");
  const [showArchived, setShowArchived] = useState<boolean>(false);
  
  // Edit & Modals
  const [renameItemId, setRenameItemId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>("");

  // Infinite Scroll Trigger Ref
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Database deactivation config
  const USE_FIRESTORE = false;

  // Initial Load
  useEffect(() => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      fetchInitialHistory();
    } else {
      loadGuestHistory();
    }
  }, [isLoggedIn, triggerRefreshTrigger, showArchived]);

  // Fetch initial paginated data
  const fetchInitialHistory = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const count = await getPromptHistoryCount(auth.currentUser.uid);
      setTotalCount(count);

      // Load first 10 items initially for speed
      const { items, lastVisible } = await loadPromptHistoryPage(auth.currentUser.uid, 10, null);
      setHistoryItems(items);
      setLastVisibleDoc(lastVisible);
      setHasMore(items.length >= 10);
    } catch (err) {
      console.error("Initial history fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load guest local state history
  const loadGuestHistory = () => {
    const storageKey = currentUser?.email
      ? `token_optimizer_history_${currentUser.email}`
      : "token_optimizer_guest_history_v2";
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHistoryItems(parsed);
          setTotalCount(parsed.length);
        } else {
          setHistoryItems([]);
          setTotalCount(0);
        }
      } catch (e) {
        setHistoryItems([]);
        setTotalCount(0);
      }
    } else {
      // Seed a default history item for premium experience representation
      const sampleItem = {
        id: "sample_hist_rec",
        title: "SaaS UI Dashboard Code Generator",
        originalPrompt: "Please write a React admin dashboard. Please ensure that it displays nice stats, sidebar and tables. I'd like it to be robust.",
        optimizedPrompt: "<role>\nFrontend Suite Engineer\n</role>\n\n<task>\nGenerate a light/night dashboard component in Tailwind with modular grids.\n</task>",
        promptType: "optimize",
        recommendedModel: "Claude 3.5 Sonnet",
        originalTokens: 80,
        optimizedTokens: 38,
        savedTokens: 42,
        reductionPercentage: 52,
        qualityScore: 94,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        pinned: false,
        favorite: true,
        archived: false,
        version: 1,
        parentId: ""
      };
      setHistoryItems([sampleItem]);
      setTotalCount(1);
      localStorage.setItem(storageKey, JSON.stringify([sampleItem]));
    }
    setHasMore(false);
  };

  // Load more pages of history
  const handleLoadMore = async () => {
    if (loading || !hasMore || !USE_FIRESTORE || !isLoggedIn || !auth.currentUser) return;
    setLoading(true);
    try {
      // Load 20 additional records per click / trigger
      const { items, lastVisible } = await loadPromptHistoryPage(
        auth.currentUser.uid,
        20,
        lastVisibleDoc
      );
      setHistoryItems(prev => [...prev, ...items]);
      setLastVisibleDoc(lastVisible);
      setHasMore(items.length >= 20);
    } catch (err) {
      console.error("Load more history failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Intersect / Infinite scroll trigger hook (Optional enhanced scroll logic)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading && isLoggedIn) {
        handleLoadMore();
      }
    }, { threshold: 0.8 });

    if (loadMoreRef.current) observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, lastVisibleDoc, isLoggedIn]);

  // Sync back to Local Storage if Guest or Sandbox user
  const saveGuestItemsLocally = (items: any[]) => {
    setHistoryItems(items);
    setTotalCount(items.length);
    const storageKey = currentUser?.email
      ? `token_optimizer_history_${currentUser.email}`
      : "token_optimizer_guest_history_v2";
    localStorage.setItem(storageKey, JSON.stringify(items));
  };

  // Quick Action: PIN
  const handleTogglePin = async (id: string, currentVal: boolean) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      await updatePromptHistory(id, { pinned: !currentVal });
      // Update local array for instantaneous feedback
      setHistoryItems(prev => prev.map(item => item.id === id ? { ...item, pinned: !currentVal } : item));
    } else {
      const updated = historyItems.map(item => item.id === id ? { ...item, pinned: !currentVal } : item);
      saveGuestItemsLocally(updated);
    }
  };

  // Quick Action: FAVORITE
  const handleToggleFavorite = async (id: string, currentVal: boolean) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      await updatePromptHistory(id, { favorite: !currentVal });
      setHistoryItems(prev => prev.map(item => item.id === id ? { ...item, favorite: !currentVal } : item));
    } else {
      const updated = historyItems.map(item => item.id === id ? { ...item, favorite: !currentVal } : item);
      saveGuestItemsLocally(updated);
    }
  };

  // Quick Action: ARCHIVE
  const handleToggleArchive = async (id: string, currentVal: boolean) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      await updatePromptHistory(id, { archived: !currentVal });
      // Filter out of current list if showing normal history
      setHistoryItems(prev => prev.filter(item => item.id !== id));
      setTotalCount(prev => prev - 1);
    } else {
      const updated = historyItems.map(item => item.id === id ? { ...item, archived: !currentVal } : item);
      saveGuestItemsLocally(updated);
    }
  };

  // Quick Action: DELETE
  const handleDeleteItem = async (id: string) => {
    if (window.confirm("Purge optimization record permanently? This cannot be undone.")) {
      if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
        await deletePromptHistory(id);
        setHistoryItems(prev => prev.filter(item => item.id !== id));
        setTotalCount(prev => prev - 1);
      } else {
        const updated = historyItems.filter(item => item.id !== id);
        saveGuestItemsLocally(updated);
      }
    }
  };

  // Quick Action: COPY
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Quick Action: DUPLICATE
  const handleDuplicateItem = async (item: any) => {
    const freshCopy = {
      ...item,
      title: `${item.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pinned: false,
      favorite: false,
      archived: false,
      version: 1,
      parentId: ""
    };

    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      const newId = await savePromptHistory(auth.currentUser.uid, {
        originalPrompt: item.originalPrompt,
        optimizedPrompt: item.optimizedPrompt,
        promptType: item.promptType,
        recommendedModel: item.recommendedModel,
        originalTokens: item.originalTokens,
        optimizedTokens: item.optimizedTokens,
        savedTokens: item.savedTokens,
        reductionPercentage: item.reductionPercentage,
        qualityScore: item.qualityScore,
        title: `${item.title} (Copy)`,
        pinned: false,
        favorite: false
      });
      if (newId) {
        fetchInitialHistory();
      }
    } else {
      const newId = "guest_hist_" + Date.now();
      const finalCopy = { ...freshCopy, id: newId };
      const updated = [finalCopy, ...historyItems];
      saveGuestItemsLocally(updated);
    }
  };

  // Quick Action: RENAME
  const handleStartRename = (id: string, currentTitle: string) => {
    setRenameItemId(id);
    setRenameValue(currentTitle);
  };

  const executeRename = async (id: string) => {
    if (!renameValue.trim()) return;
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      await updatePromptHistory(id, { title: renameValue.trim() });
      setHistoryItems(prev => prev.map(item => item.id === id ? { ...item, title: renameValue.trim() } : item));
    } else {
      const updated = historyItems.map(item => item.id === id ? { ...item, title: renameValue.trim() } : item);
      saveGuestItemsLocally(updated);
    }
    setRenameItemId(null);
  };

  // Quick Action: EXPORT
  const handleExportItem = (item: any) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(item, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `prompt_optimizer_report_${item.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Math logic for filters
  const filteredHistory = historyItems.filter(item => {
    // 1. Archive check
    if (item.archived !== showArchived) return false;

    // 2. Search check
    const matchesSearch = searchQuery.trim() === "" ||
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.originalPrompt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.optimizedPrompt?.toLowerCase().includes(searchQuery.toLowerCase());

    // 3. Model filter check
    const matchesModel = selectedModelFilter === "all" ||
      (selectedModelFilter === "haiku" && item.recommendedModel?.toLowerCase().includes("haiku")) ||
      (selectedModelFilter === "sonnet" && item.recommendedModel?.toLowerCase().includes("sonnet")) ||
      (selectedModelFilter === "opus" && item.recommendedModel?.toLowerCase().includes("opus")) ||
      (selectedModelFilter === "gpt" && (item.recommendedModel?.toLowerCase().includes("gpt") || item.recommendedModel?.toLowerCase().includes("openai"))) ||
      (selectedModelFilter === "gemini" && item.recommendedModel?.toLowerCase().includes("gemini"));

    // 4. Category filter check
    const matchesCategory = selectedCategoryFilter === "all" ||
      item.promptType?.toLowerCase() === selectedCategoryFilter.toLowerCase() ||
      item.category?.toLowerCase() === selectedCategoryFilter.toLowerCase();

    // 5. Time check
    let matchesTime = true;
    if (selectedTimeFilter !== "all") {
      const now = new Date();
      const created = new Date(item.createdAt || item.timestamp);
      const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);

      if (selectedTimeFilter === "today" && created.toDateString() !== now.toDateString()) {
        matchesTime = false;
      } else if (selectedTimeFilter === "yesterday" && Math.floor(diffDays) > 1) {
        matchesTime = false;
      } else if (selectedTimeFilter === "last7" && diffDays > 7) {
        matchesTime = false;
      } else if (selectedTimeFilter === "last30" && diffDays > 30) {
        matchesTime = false;
      }
    }

    return matchesSearch && matchesModel && matchesCategory && matchesTime;
  });

  // Bucketing groups for render
  const bucketedGroups: { [key: string]: any[] } = {
    "Pinned": filteredHistory.filter(i => i.pinned),
    "Favorites": filteredHistory.filter(i => i.favorite && !i.pinned),
    "History Feed": filteredHistory.filter(i => !i.pinned && !i.favorite)
  };

  return (
    <div 
      className={`relative h-screen flex flex-col bg-[#070b13] border-r border-[#1e293b]/50 transition-all duration-300 z-55 ${
        isOpen ? "w-[335px]" : "w-0 overflow-hidden border-r-0"
      }`}
    >
      {/* Top Sidebar Header */}
      <div className="flex items-center justify-between p-4 px-5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-brand animate-pulse" />
          <span className="font-mono text-xs font-black uppercase tracking-widest text-[#F1F5F9]">
            Prompt History ({totalCount})
          </span>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          title="Collapse Sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Control Area: Search and Filters */}
      <div className="p-4 space-y-3 border-b border-slate-800/60 bg-[#0c1220]">
        
        {/* Search Field */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
          <input
            type="text"
            className="w-full bg-[#121927] border border-slate-700/80 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand/60 transition"
            placeholder="Search past prompts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Triple Filters Rows */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          
          <div className="space-y-1">
            <span className="text-slate-500 block uppercase font-extrabold tracking-wider">Engine Model</span>
            <select
              value={selectedModelFilter}
              onChange={(e) => setSelectedModelFilter(e.target.value)}
              className="w-full bg-[#121927] border border-slate-800 rounded-lg p-1.5 text-slate-300 focus:outline-none focus:border-brand/40 cursor-pointer"
            >
              <option value="all">All Models</option>
              <option value="sonnet">Claude Sonnet</option>
              <option value="haiku">Claude Haiku</option>
              <option value="opus">Claude Opus</option>
              <option value="gpt">GPT Pro</option>
              <option value="gemini">Gemini Advanced</option>
            </select>
          </div>

          <div className="space-y-1">
            <span className="text-slate-500 block uppercase font-extrabold tracking-wider">Type</span>
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="w-full bg-[#121927] border border-slate-800 rounded-lg p-1.5 text-slate-300 focus:outline-none focus:border-brand/40 cursor-pointer"
            >
              <option value="all">All Modes</option>
              <option value="optimize">Optimize</option>
              <option value="reconstruct">Reconstruct</option>
              <option value="coding">Coding</option>
              <option value="writing">Writing</option>
              <option value="marketing">Marketing</option>
            </select>
          </div>

        </div>

        <div className="flex items-center justify-between pt-1">
          {/* Time boundaries slider drop */}
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedTimeFilter}
              onChange={(e) => setSelectedTimeFilter(e.target.value)}
              className="bg-transparent text-[#94A3B8] border-none text-[10px] uppercase font-bold focus:outline-none cursor-pointer"
            >
              <option value="all">Anytime</option>
              <option value="today">Today Only</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7">Last 7 Days</option>
              <option value="last30">Last 30 Days</option>
            </select>
          </div>

          {/* Toggle show archive */}
          <button
            onClick={() => setShowArchived(prev => !prev)}
            className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition flex items-center gap-1 ${
              showArchived ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-slate-850 text-slate-400 hover:text-white"
            }`}
          >
            <Archive className="w-3 h-3" />
            <span>{showArchived ? "Archived View" : "Archive"}</span>
          </button>
        </div>

      </div>

      {/* Main List Scroller */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-2 select-none">
            <Inbox className="w-8 h-8 text-slate-600 animate-pulse" />
            <div className="text-[10px] text-slate-500 font-mono">
              {showArchived ? "No archived optimization records" : "No prompt history matching filters"}
            </div>
          </div>
        ) : (
          Object.entries(bucketedGroups).map(([groupName, items]) => {
            if (items.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1.5">
                <span className="text-[9px] uppercase tracking-widest text-slate-500 font-extrabold px-1.5 block">
                  {groupName} ({items.length})
                </span>
                <div className="space-y-1">
                  {items.map((item) => {
                    const isActive = activeItemId === item.id;
                    const isRenaming = renameItemId === item.id;
                    
                    return (
                      <div 
                        key={item.id}
                        className={`group rounded-xl p-3 border text-left transition duration-150 flex flex-col space-y-2 ${
                          isActive 
                            ? "bg-[#1E293B] border-brand/60 shadow-md relative" 
                            : "bg-[#0b101b] border-slate-800 hover:border-slate-705"
                        }`}
                      >
                        
                        {/* Title and Header fields */}
                        <div className="flex items-start justify-between gap-1.5">
                          {isRenaming ? (
                            <div className="flex items-center gap-1.5 flex-grow">
                              <input
                                autoFocus
                                type="text"
                                className="bg-[#121927] border border-brand/40 text-xs text-white rounded px-1.5 py-0.5 w-full focus:outline-none"
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && executeRename(item.id)}
                              />
                              <button 
                                onClick={() => executeRename(item.id)}
                                className="p-1 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div 
                              onClick={() => onLoadHistoryItem(item)} 
                              className="cursor-pointer select-none flex-grow min-w-0"
                            >
                              <div className="text-xs font-bold text-white hover:text-brand truncate leading-tight">
                                {item.title || "Untitled Run"}
                              </div>
                              <span className="text-[9.5px] font-mono text-slate-500 block mt-0.5 capitalize">
                                {item.promptType || "optimize"} Mode
                              </span>
                            </div>
                          )}

                          {/* Pin / Star active indicator */}
                          <div className="flex items-center gap-1">
                            {item.pinned && <Pin className="w-3 h-3 text-brand fill-brand" />}
                            {item.favorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                          </div>
                        </div>

                        {/* Middle: score, model, token saved */}
                        <div 
                          onClick={() => onLoadHistoryItem(item)}
                          className="grid grid-cols-2 gap-1 px-1.5 py-1 bg-slate-900/40 rounded border border-slate-800/40 text-[9.5px] font-mono text-slate-450 cursor-pointer"
                        >
                          <div>
                            <span className="text-slate-500">Score: </span>
                            <span className="text-brand font-black">{item.qualityScore || 90}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-emerald-400">-{item.savedTokens || 0} tokens</span>
                          </div>
                          <div className="col-span-2 text-slate-400 truncate text-[9px]">
                            {item.recommendedModel || "Claude 3.5 Sonnet"}
                          </div>
                        </div>

                        {/* Inline Actions - Quick Tool belt */}
                        <div className="flex items-center justify-between text-[#94A3B8] border-t border-slate-800/45 pt-2 mt-1">
                          
                          {/* Left: reopen/inspect action */}
                          <button
                            onClick={() => onLoadHistoryItem(item)}
                            className="text-[10px] font-bold hover:text-brand flex items-center gap-1 transition cursor-pointer"
                            title="Open in Workspace"
                          >
                            <Eye className="w-3 h-3 text-brand" />
                            <span>Open</span>
                          </button>

                          {/* Right: small quick action icons */}
                          <div className="flex items-center gap-2">
                            
                            {/* Star trigger */}
                            <button
                              onClick={() => handleToggleFavorite(item.id, item.favorite)}
                              className={`p-1 hover:text-amber-350 transition cursor-pointer ${item.favorite ? "text-amber-400" : "text-slate-500"}`}
                              title={item.favorite ? "Unstar" : "Star"}
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>

                            {/* Pin trigger */}
                            <button
                              onClick={() => handleTogglePin(item.id, item.pinned)}
                              className={`p-1 hover:text-[#E89951] transition cursor-pointer ${item.pinned ? "text-brand" : "text-slate-500"}`}
                              title={item.pinned ? "Unpin" : "Pin prompt of interest"}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>

                            {/* Options dropdown menu list actions */}
                            <div className="relative inline-block hover:text-brand">
                              <select
                                onChange={(e) => {
                                  const action = e.target.value;
                                  if (action === "rename") handleStartRename(item.id, item.title);
                                  else if (action === "copy") handleCopyText(item.optimizedPrompt);
                                  else if (action === "dup") handleDuplicateItem(item);
                                  else if (action === "archive") handleToggleArchive(item.id, item.archived);
                                  else if (action === "delete") handleDeleteItem(item.id);
                                  else if (action === "export") handleExportItem(item);
                                  
                                  e.target.value = "default";
                                }}
                                defaultValue="default"
                                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                                title="Action Menu"
                              >
                                <option value="default" disabled>&bull;&bull;&bull;</option>
                                <option value="rename">✏️ Rename Title</option>
                                <option value="copy">📋 Copy Code</option>
                                <option value="dup">👥 Duplicate</option>
                                <option value="archive">📥 {item.archived ? "Unarchive" : "Archive"}</option>
                                <option value="export">📤 Export Session</option>
                                <option value="delete">❌ Delete Record</option>
                              </select>
                              <span className="text-xs font-black cursor-pointer px-1 text-slate-500 group-hover:text-white select-none">&bull;&bull;&bull;</span>
                            </div>

                          </div>

                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}

        {/* Load More Trigger Area for Infinite Scroll / View More */}
        {hasMore && isLoggedIn && (
          <div ref={loadMoreRef} className="pt-2 pb-6 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700/60 rounded-xl cursor-pointer text-[10px] font-bold text-slate-400 transition w-full flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Loading additional items...</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" />
                  <span>View More</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Guest Locked Panel Footer Banner */}
      {!isLoggedIn && (
        <div className="p-3 bg-brand/5 border-t border-slate-800 text-center select-none space-y-1">
          <div className="text-[10px] text-brand uppercase font-black tracking-widest flex items-center justify-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Sandbox Registry</span>
          </div>
          <div className="text-[9px] text-[#94A3B8] leading-normal font-sans">
            Register your workspace to unlock cloud-syncing, infinite history metrics, and version comparisons.
          </div>
        </div>
      )}
    </div>
  );
}

// Subordinate Chevron icon workaround mapping if not previously resolved:
function ChevronDown(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m6 9 6 6 6-6"/></svg>
  );
}
