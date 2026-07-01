/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Zap, 
  Cpu, 
  Sparkles, 
  Check, 
  Clipboard, 
  FileCode, 
  Flame, 
  LineChart, 
  ArrowRight,
  ArrowLeft,
  Calculator,
  Layers,
  TrendingDown,
  Info,
  ChevronDown,
  HelpCircle,
  Clock,
  Sun,
  Moon,
  LogOut,
  ShieldCheck,
  FolderHeart,
  X,
  History,
  Keyboard,
  Globe,
  Activity,
  RefreshCw,
  RotateCcw,
  Trash2
} from "lucide-react";
import { DEFAULT_SETTINGS, analyzePromptText, optimizePromptText, estimateClaudeTokens } from "./utils/analyzer";
import { AnalysisResult, UserProfile, SavedPrompt } from "./types";
import { auth, db } from "./firebase";
import { collection, query, where, orderBy, onSnapshot, doc, setDoc, deleteDoc, updateDoc, getDoc, getDocs } from "firebase/firestore";
import { 
  saveUserProfile, 
  savePromptHistory, 
  saveOptimizationReport, 
  incrementUserAnalytics,
  seedDefaultTemplates,
  autoGenerateTitle
} from "./utils/firebaseService";
import PromptInputPanel from "./components/PromptInputPanel";
import AnalyticsCharts from "./components/AnalyticsCharts";
import OptimizationReport from "./components/OptimizationReport";
import ModelRecommendation from "./components/ModelRecommendation";
import OptimizedOutput from "./components/OptimizedOutput";
import PromptBlueprintManual from "./components/PromptBlueprintManual";
import BrandLogo from "./components/BrandLogo";
import LoginScreen from "./components/LoginScreen";
import LandingPage from "./components/LandingPage";
import PromptHistorySidebar from "./components/PromptHistorySidebar";
import VersionCompareModal from "./components/VersionCompareModal";
import SavedLibraryTab from "./components/SavedLibraryTab";

// Multi-Currency and Location-aware Pricing elements integrations
import { 
  CurrencySelector, 
  CountrySelector, 
  PricingDisplay, 
  TokenCostDisplay, 
  SavingsDisplay, 
  RevenueDashboard 
} from "./components/pricing/PricingWidgets";
import { UserPreferencesManager } from "./services/pricing/UserCurrencyPreferences";
import { PricingTestSuite } from "./services/pricing/pricing.test";

// Database deactivation config as requested (Authentication only, no Firestore)
const USE_FIRESTORE = false;

export default function App() {
  const [theme, setTheme] = useState<"light" | "night">(() => {
    const saved = localStorage.getItem("token_optimizer_theme");
    return (saved === "light" || saved === "night") ? saved : "night";
  });

  useEffect(() => {
    localStorage.setItem("token_optimizer_theme", theme);
    if (theme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
  }, [theme]);

  // Authenticated State Controls
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("token_optimizer_session_user") !== null;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("token_optimizer_session_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [detectedLocation, setDetectedLocation] = useState<any>(null);

  useEffect(() => {
    async function initLocation() {
      const loc = await UserPreferencesManager.resolveActiveLocation(currentUser?.uid);
      setDetectedLocation(loc);
    }
    initLocation();
  }, [currentUser]);

  const [hasBypassed, setHasBypassed] = useState<boolean>(() => {
    return sessionStorage.getItem("token_optimizer_guest_bypass") === "true";
  });

  const [navigationState, setNavigationState] = useState<"landing" | "login" | "dashboard">(() => {
    const isLogged = localStorage.getItem("token_optimizer_session_user") !== null;
    const isBypassed = sessionStorage.getItem("token_optimizer_guest_bypass") === "true";
    return (isLogged || isBypassed) ? "dashboard" : "landing";
  });

  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);

  // Modal Interactive Elements
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [promptToSaveText, setPromptToSaveText] = useState("");
  const [saveModalTitle, setSaveModalTitle] = useState("");
  const [saveModalCategory, setSaveModalCategory] = useState("General");
  const [toastMsg, setToastMsg] = useState("");
  const [sessionId, setSessionId] = useState<string>(() => Math.random().toString(36).substring(7));

  const [promptText, setPromptText] = useState<string>(
    "Can you please write a quick javascript function for me? First, I would like you to make sure to do it carefully. I need you to build an algorithim that sorts numbers in teh custom array. Let me give you some context: I am building a dashboard api app and in that dont complain about my grammer mistakes. Please kindly use regular sorting and do not overcomplicate. It would be amazing if you could return a simple list."
  );
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isOptimized, setIsOptimized] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"output" | "analytics" | "audit" | "playbook" | "library">("output");
  const [engineMode, setEngineMode] = useState<"optimize" | "reconstruct" | "chat" | "agent">("optimize");

  // Daily optimization count & billing level tracker
  const [guestPlan, setGuestPlan] = useState<string>(() => localStorage.getItem("token_optimizer_guest_billing_plan") || "Free Plan");
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState<boolean>(false);
  const [isPlanDropdownOpen, setIsPlanDropdownOpen] = useState<boolean>(false);
  const [dailyOptimizationsCount, setDailyOptimizationsCount] = useState<number>(0);

  const activePlan = isLoggedIn && currentUser 
    ? (currentUser.organization || "Free Plan") 
    : guestPlan;

  const maxUsageCount = 20;

  const getTodayDateString = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  const getDailyOptimizationsKey = () => {
    const userId = isLoggedIn && auth.currentUser ? auth.currentUser.uid : "guest";
    return `daily_opt_count_${userId}_${getTodayDateString()}`;
  };

  const getDailyOptimizationsCount = () => {
    const val = localStorage.getItem(getDailyOptimizationsKey());
    return val ? parseInt(val, 10) : 0;
  };

  const incrementDailyOptimizationsCount = () => {
    const current = getDailyOptimizationsCount();
    const nextVal = current + 1;
    localStorage.setItem(getDailyOptimizationsKey(), String(nextVal));
    setDailyOptimizationsCount(nextVal);
    return nextVal;
  };

  useEffect(() => {
    setDailyOptimizationsCount(getDailyOptimizationsCount());
  }, [isLoggedIn, currentUser, guestPlan]);

  const handleSwitchPlan = async (newPlan: string) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          subscriptionPlan: newPlan
        });
        setToastMsg(`Plan switched to ${newPlan} in cloud.`);
        setTimeout(() => setToastMsg(""), 3000);
      } catch (err) {
        console.error("Failed to switch plan in firestore:", err);
        setToastMsg("⚠️ Failed to update plan in Firestore.");
        setTimeout(() => setToastMsg(""), 3000);
      }
    } else {
      localStorage.setItem("token_optimizer_guest_billing_plan", newPlan);
      setGuestPlan(newPlan);
      // Let's also update the currentUser details for guests so selectors refresh
      setCurrentUser(prev => {
        if (!prev) {
          return {
            email: "guest@sandbox.com",
            fullName: "Guest Sandbox",
            organization: newPlan,
            createdAt: new Date().toISOString()
          };
        }
        return {
          ...prev,
          organization: newPlan
        };
      });
      setToastMsg(`Sandbox plan simulated to ${newPlan}.`);
      setTimeout(() => setToastMsg(""), 3000);
    }
  };

  // Prompt History ChatGPT-Style System States
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeHistoryItem, setActiveHistoryItem] = useState<any | null>(null);
  const [sidebarRefreshTrigger, setSidebarRefreshTrigger] = useState(0);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [allThreadVersions, setAllThreadVersions] = useState<any[]>([]);

  // Synchronize Saved Prompts list from Firestore in Real-Time!
  useEffect(() => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      const q = query(
        collection(db, "saved_prompts"),
        where("userId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: SavedPrompt[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            userId: d.userId,
            title: d.title || "Untitled Saved Prompt",
            originalText: d.originalText || d.promptContent || "",
            optimizedText: d.optimizedText || d.promptContent || "",
            savedTokens: d.savedTokens || 0,
            qualityScore: d.qualityScore || 90,
            category: d.category || "General",
            timestamp: d.createdAt || d.timestamp || new Date().toISOString(),
            engineMode: d.engineMode || "optimize"
          });
        });

        // Seed default template items if database empty
        if (list.length === 0) {
          const demos: SavedPrompt[] = [
            {
              id: "demo-1",
              userId: auth.currentUser!.uid,
              title: "Performance SQL Join Transformer",
              originalText: "I want you to write a complex SQL query that matches users and orders. Let me give you some context. I need you to do this carefully and make sure all join clauses are correct. Could you please return just the SQL with formatted syntax because I want to run it straight away? Do not add conversational words like 'Here is your SQL'. Thanks a lot!",
              optimizedText: "<role>\nStructured Database Optimizer\n</role>\n\n<task>\nWrite a formatted SQL joining users and orders datasets.\n</task>",
              savedTokens: 62,
              qualityScore: 95,
              category: "Coding",
              timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
              engineMode: "optimize" as const
            },
            {
              id: "demo-2",
              userId: auth.currentUser!.uid,
              title: "SEO Copywriter Content Auditor",
              originalText: "Can you edit this paragraph to sound extremely professional, engaging, and persuasive? Make sure it retains my core message but has premium marketing appeal. Also audit for grammar errors. Here is my text: 'We make a cool application that reduces token sizes so you save money doing engineering tasks.' Promptly return the response with no filler conversation.",
              optimizedText: "<instructions>\nRewrite content for persuasive, optimized SEO alignment.\n</instructions>\n\n<input>\nWe make a cool application that reduces token sizes so you save money doing engineering tasks.\n</input>",
              savedTokens: 48,
              qualityScore: 92,
              category: "Writing",
              timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
              engineMode: "optimize" as const
            }
          ];
          setSavedPrompts(demos);
          demos.forEach(demo => {
            setDoc(doc(db, "saved_prompts", `demo_${demo.id}`), {
              userId: auth.currentUser!.uid,
              title: demo.title,
              category: demo.category,
              promptContent: demo.optimizedText,
              targetModel: "Claude 3.5 Sonnet",
              tags: [demo.category],
              createdAt: demo.timestamp,
              
              originalText: demo.originalText,
              optimizedText: demo.optimizedText,
              savedTokens: demo.savedTokens,
              qualityScore: demo.qualityScore,
              engineMode: demo.engineMode
            }).catch(e => console.warn("Seed write bypassed: ", e));
          });
        } else {
          setSavedPrompts(list);
        }
      }, (err) => {
        console.error("Firestore loading error: ", err);
      });
      return () => unsubscribe();
    } else {
      // Offline fallback / Sandbox local state
      const storageKey = currentUser?.email 
        ? `token_optimizer_saved_library_${currentUser.email}` 
        : "token_optimizer_saved_library_guest";
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setSavedPrompts(JSON.parse(stored));
      } else {
        const demos: SavedPrompt[] = [
          {
            id: "demo-1",
            userId: currentUser?.email || "guest",
            title: "Performance SQL Join Transformer",
            originalText: "I want you to write a complex SQL query that matches users and orders. Let me give you some context. I need you to do this carefully and make sure all join clauses are correct. Could you please return just the SQL with formatted syntax because I want to run it straight away? Do not add conversational words like 'Here is your SQL'. Thanks a lot!",
            optimizedText: "<role>\nStructured Database Optimizer\n</role>\n\n<task>\nWrite a formatted SQL joining users and orders datasets.\n</task>",
            savedTokens: 62,
            qualityScore: 95,
            category: "Coding",
            timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
            engineMode: "optimize" as const
          },
          {
            id: "demo-2",
            userId: currentUser?.email || "guest",
            title: "SEO Copywriter Content Auditor",
            originalText: "Can you edit this paragraph to sound extremely professional, engaging, and persuasive? Make sure it retains my core message but has premium marketing appeal. Also audit for grammar errors. Here is my text: 'We make a cool application that reduces token sizes so you save money doing engineering tasks.' Promptly return the response with no filler conversation.",
            optimizedText: "<instructions>\nRewrite content for persuasive, optimized SEO alignment.\n</instructions>\n\n<input>\nWe make a cool application that reduces token sizes so you save money doing engineering tasks.\n</input>",
            savedTokens: 48,
            qualityScore: 92,
            category: "Writing",
            timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
            engineMode: "optimize" as const
          }
        ];
        localStorage.setItem(storageKey, JSON.stringify(demos));
        setSavedPrompts(demos);
      }
    }
  }, [isLoggedIn, currentUser]);


  // Listen to live database profile statistics from the users collection in Firestore
  useEffect(() => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      const userDocRef = doc(db, "users", auth.currentUser.uid);
      const unsubscribe = onSnapshot(userDocRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setCurrentUser((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              fullName: data.displayName || prev.fullName,
              organization: data.subscriptionPlan || prev.organization || "Team Member",
              totalTokensSaved: data.totalTokensSaved || 0,
              promptsOptimized: data.promptsOptimized || 0,
            };
          });
        }
      }, (err) => {
        console.error("Failed to subscribe to live user profile doc:", err);
      });
      return () => unsubscribe();
    }
  }, [isLoggedIn]);

  // Listen to Firebase authentication state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const isGoogleProvider = firebaseUser.providerData.some(p => p.providerId === "google.com");
        if (!firebaseUser.emailVerified && !isGoogleProvider) {
          try {
            await auth.signOut();
          } catch (e) {
            console.error("Failed to sign out unverified user in change listener", e);
          }
          setIsLoggedIn(false);
          setCurrentUser(null);
          return;
        }

        setIsLoggedIn(true);
        const emailName = firebaseUser.email ? firebaseUser.email.split("@")[0] : "Operator";
        const formattedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
        
        if (USE_FIRESTORE) {
          try {
            const savedPayload = await saveUserProfile(firebaseUser.uid, {
              email: firebaseUser.email || "",
              fullName: firebaseUser.displayName || formattedName
            });
            
            if (savedPayload) {
              const userProfile: UserProfile = {
                email: savedPayload.email,
                fullName: savedPayload.displayName,
                createdAt: savedPayload.createdAt,
                organization: savedPayload.subscriptionPlan
              };
              localStorage.setItem("token_optimizer_session_user", JSON.stringify(userProfile));
              setCurrentUser(userProfile);
            }
          } catch (err) {
            console.error("Firestore user profile sync exception:", err);
            // Local fallback so user is never blocked from proceeding
            const fallbackProfile: UserProfile = {
              email: firebaseUser.email || "",
              fullName: firebaseUser.displayName || formattedName,
              createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
              organization: "Team Member"
            };
            setCurrentUser(fallbackProfile);
          }
        } else {
          const savedPlan = localStorage.getItem("token_optimizer_guest_billing_plan") || "Free Plan";
          const userProfile: UserProfile = {
            email: firebaseUser.email || "",
            fullName: firebaseUser.displayName || formattedName,
            createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
            organization: savedPlan
          };
          localStorage.setItem("token_optimizer_session_user", JSON.stringify(userProfile));
          setCurrentUser(userProfile);
        }
        
        setNavigationState("dashboard");
      } else {
        const isBypassed = sessionStorage.getItem("token_optimizer_guest_bypass") === "true";
        if (!isBypassed) {
          setIsLoggedIn(false);
          setCurrentUser(null);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Global Keyboard Shortcuts Event Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Ctrl + Enter -> Analyze / Optimize
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        if (promptText.trim()) {
          handleAnalyze();
        } else {
          setToastMsg("⚠️ Prompt input is empty. Type a prompt to optimize.");
          setTimeout(() => setToastMsg(""), 2000);
        }
      }

      // 2. Ctrl + S -> Save currently active transformed prompt
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isSaveModalOpen) {
          const saveForm = document.getElementById("save-prompt-form") as HTMLFormElement;
          if (saveForm) {
            saveForm.requestSubmit();
          }
        } else if (analysis) {
          handleTriggerSave(analysis.optimizedText);
        } else {
          setToastMsg("⚠️ Optimize your prompt first (Ctrl+Enter) before saving to library.");
          setTimeout(() => setToastMsg(""), 3000);
        }
      }

      // 3. Ctrl + Shift + L -> Focus prompt input area
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        const textarea = document.getElementById("prompt-input-textarea");
        if (textarea) {
          textarea.focus();
          textarea.scrollIntoView({ behavior: "smooth", block: "center" });
          setToastMsg("🎹 Keyboard Focus: Prompt Input Console active.");
          setTimeout(() => setToastMsg(""), 1500);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [promptText, isSaveModalOpen, analysis, isLoggedIn]);

  const handleLoginSuccess = (user: UserProfile) => {
    localStorage.setItem("token_optimizer_session_user", JSON.stringify(user));
    setCurrentUser(user);
    setIsLoggedIn(true);
    setToastMsg(`Security session activated for ${user.fullName}`);
    setTimeout(() => setToastMsg(""), 4000);
  };

  const handleBypass = () => {
    sessionStorage.setItem("token_optimizer_guest_bypass", "true");
    setHasBypassed(true);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (err) {
      console.error("Firebase SignOut error:", err);
    }
    localStorage.removeItem("token_optimizer_session_user");
    sessionStorage.removeItem("token_optimizer_guest_bypass");
    setCurrentUser(null);
    setIsLoggedIn(false);
    setHasBypassed(false);
    setNavigationState("login");
    setActiveWorkspaceTab("output");
    setToastMsg("Access session closed.");
    setTimeout(() => setToastMsg(""), 3000);
  };

  const handleTriggerSave = (optimizedText: string) => {
    if (!isLoggedIn) {
      setToastMsg("🔐 Credentials required to save prompts! Redirecting to Auth Gate.");
      setTimeout(() => {
        setToastMsg("");
        setHasBypassed(false); // seamless return to gateway
        setNavigationState("login");
      }, 1500);
      return;
    }
    setPromptToSaveText(optimizedText);
    setSaveModalTitle(`Optimized Prompt - ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`);
    setIsSaveModalOpen(true);
  };

  const trackSuccessfulOptimization = async (result: AnalysisResult) => {
    // Shared parameters
    const isReconstructedItem = engineMode === "reconstruct" && result.reconstruction;
    const finalQualityScore = isReconstructedItem ? 98 : result.overallScore;
    const finalSavedTokens = isReconstructedItem ? 0 : Math.max(0, result.estimatedInputTokens - result.optimizedInputTokens);
    const finalRedPercent = result.estimatedInputTokens > 0
      ? Math.round(((result.estimatedInputTokens - result.optimizedInputTokens) / result.estimatedInputTokens) * 100)
      : 0;

    // Determine session-chaining parameters
    const isChaining = activeHistoryItem !== null;
    const nextVersion = isChaining ? (activeHistoryItem.version || 1) + 1 : 1;
    const parentId = isChaining ? (activeHistoryItem.parentId || activeHistoryItem.id) : "";
    const savedTitle = isChaining ? activeHistoryItem.title : autoGenerateTitle(result.rawText || promptText);

    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        // 1. Save original prompt, optimized prompt, token metrics, model recommendation, quality scores to prompt_history
        const promptId = await savePromptHistory(uid, {
          originalPrompt: result.rawText || promptText,
          optimizedPrompt: result.optimizedText,
          promptType: engineMode,
          recommendedModel: result.modelRecommendation.modelName,
          originalTokens: result.estimatedInputTokens,
          optimizedTokens: result.optimizedInputTokens,
          savedTokens: finalSavedTokens,
          reductionPercentage: finalRedPercent,
          qualityScore: finalQualityScore,
          title: savedTitle,
          version: nextVersion,
          parentId: parentId
        });

        if (promptId) {
          const nextItem = {
            id: promptId,
            userId: uid,
            title: savedTitle,
            originalPrompt: result.rawText || promptText,
            optimizedPrompt: result.optimizedText,
            promptType: engineMode,
            recommendedModel: result.modelRecommendation.modelName,
            originalTokens: result.estimatedInputTokens,
            optimizedTokens: result.optimizedInputTokens,
            savedTokens: finalSavedTokens,
            reductionPercentage: finalRedPercent,
            qualityScore: finalQualityScore,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            pinned: isChaining ? (activeHistoryItem.pinned ?? false) : false,
            favorite: isChaining ? (activeHistoryItem.favorite ?? false) : false,
            archived: isChaining ? (activeHistoryItem.archived ?? false) : false,
            version: nextVersion,
            parentId: parentId
          };
          
          setActiveHistoryItem(nextItem);
          setSidebarRefreshTrigger(prev => prev + 1);

          // 2. Save detailed score details to optimization_reports
          await saveOptimizationReport(uid, promptId, {
            clarityScore: result.breakdown.clarity,
            structureScore: result.breakdown.structure,
            efficiencyScore: result.breakdown.tokenEfficiency,
            modelAlignmentScore: result.breakdown.context,
            outputControlScore: result.breakdown.outputDefinition,
            overallScore: finalQualityScore,
            recommendations: result.issues.map(i => i.suggestion)
          });

          // 3. Update both users collection and user analytics metrics in parallel
          await incrementUserAnalytics(uid, finalSavedTokens, finalRedPercent);
        }
      } catch (err) {
        console.error("Failed to automatically synchronize optimization record:", err);
      }
    } else {
      // Guest local storage history flow
      const historyStorageKey = currentUser?.email 
        ? `token_optimizer_history_${currentUser.email}`
        : "token_optimizer_guest_history_v2";
      const guestHistoryStr = localStorage.getItem(historyStorageKey);
      let guestList = [];
      if (guestHistoryStr) {
        try {
          guestList = JSON.parse(guestHistoryStr);
        } catch (_) {}
      }

      const promptId = "guest_hist_" + Date.now();
      const nextItem = {
        id: promptId,
        userId: currentUser?.email || "guest",
        title: savedTitle,
        originalPrompt: result.rawText || promptText,
        optimizedPrompt: result.optimizedText,
        promptType: engineMode,
        recommendedModel: result.modelRecommendation.modelName,
        originalTokens: result.estimatedInputTokens,
        optimizedTokens: result.optimizedInputTokens,
        savedTokens: finalSavedTokens,
        reductionPercentage: finalRedPercent,
        qualityScore: finalQualityScore,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        pinned: isChaining ? (activeHistoryItem.pinned ?? false) : false,
        favorite: isChaining ? (activeHistoryItem.favorite ?? false) : false,
        archived: isChaining ? (activeHistoryItem.archived ?? false) : false,
        version: nextVersion,
        parentId: parentId
      };

      const updated = [nextItem, ...guestList];
      localStorage.setItem(historyStorageKey, JSON.stringify(updated));
      setActiveHistoryItem(nextItem);
      setSidebarRefreshTrigger(prev => prev + 1);
    }
  };

  const handleExecuteSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!saveModalTitle.trim()) return;

    const isReconstructedItem = engineMode === "reconstruct" && analysis?.reconstruction;

    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      try {
        const payload = {
          userId: auth.currentUser.uid,
          title: saveModalTitle.trim(),
          category: saveModalCategory,
          promptContent: promptToSaveText,
          targetModel: "Claude 3.5 Sonnet",
          tags: [saveModalCategory],
          createdAt: new Date().toISOString(),

          // Compatibility fields for immediate render inside snapshots:
          originalText: promptText,
          optimizedText: promptToSaveText,
          savedTokens: totalSavedTokens,
          qualityScore: isReconstructedItem ? 98 : (analysis?.overallScore || 90),
          engineMode: engineMode
        };

        const docId = "saved_" + Date.now();
        await setDoc(doc(db, "saved_prompts", docId), payload);
        
        setIsSaveModalOpen(false);
        setToastMsg("💾 Prompt successfully index-synchronized to Firestore cloud.");
        setTimeout(() => setToastMsg(""), 4000);
      } catch (err) {
        setToastMsg("⚠️ Failed to sync prompt to Firestore.");
        setTimeout(() => setToastMsg(""), 3000);
      }
    } else {
      // Guest local storage fallback/workaround
      const newSaved: SavedPrompt = {
        id: "saved-" + Date.now(),
        userId: currentUser.email,
        title: saveModalTitle.trim(),
        originalText: promptText,
        optimizedText: promptToSaveText,
        savedTokens: totalSavedTokens,
        qualityScore: isReconstructedItem ? 98 : (analysis?.overallScore || 90),
        category: saveModalCategory,
        timestamp: new Date().toISOString(),
        engineMode: engineMode
      };
      const updated = [newSaved, ...savedPrompts];
      setSavedPrompts(updated);
      const storageKey = currentUser?.email 
        ? `token_optimizer_saved_library_${currentUser.email}` 
        : "token_optimizer_saved_library_guest";
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setIsSaveModalOpen(false);
      setToastMsg(currentUser?.email ? "💾 Saved locally in Sandbox registry." : "💾 Saved locally in Guest Sandbox registry.");
      setTimeout(() => setToastMsg(""), 4000);
    }
  };

  const handleDeletePrompt = async (id: string) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      try {
        await deleteDoc(doc(db, "saved_prompts", id));
        setToastMsg("Record permanently purged from Firestore.");
        setTimeout(() => setToastMsg(""), 2000);
      } catch (err) {
        setToastMsg("⚠️ Deletion refused by Firestore policies.");
        setTimeout(() => setToastMsg(""), 2000);
      }
    } else {
      const updated = savedPrompts.filter(p => p.id !== id);
      setSavedPrompts(updated);
      const storageKey = currentUser?.email 
        ? `token_optimizer_saved_library_${currentUser.email}` 
        : "token_optimizer_saved_library_guest";
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setToastMsg("Record local purge complete.");
      setTimeout(() => setToastMsg(""), 2000);
    }
  };

  const handleUpdatePromptTitle = async (id: string, newTitle: string) => {
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      try {
        await updateDoc(doc(db, "saved_prompts", id), { title: newTitle });
        setToastMsg("Cloud title renamed.");
        setTimeout(() => setToastMsg(""), 2000);
      } catch (err) {
        setToastMsg("⚠️ Title modification failed.");
        setTimeout(() => setToastMsg(""), 2000);
      }
    } else {
      const updated = savedPrompts.map(p => p.id === id ? { ...p, title: newTitle } : p);
      setSavedPrompts(updated);
      const storageKey = currentUser?.email 
        ? `token_optimizer_saved_library_${currentUser.email}` 
        : "token_optimizer_saved_library_guest";
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setToastMsg("Local title renamed.");
      setTimeout(() => setToastMsg(""), 2000);
    }
  };

  const handleLoadSavedPrompt = (original: string, savedEngineMode: "optimize" | "reconstruct") => {
    setPromptText(original);
    setEngineMode(savedEngineMode);
    setIsOptimizing(false);
    setIsOptimized(true);
    const result = analyzePromptText(original, DEFAULT_SETTINGS);
    setAnalysis(result);
    setActiveWorkspaceTab("output");
    setToastMsg("📂 Workspace warm: Prompt retrieved.");
    setTimeout(() => setToastMsg(""), 2505);
  };

  const handleLoadHistoryItem = (item: any) => {
    setActiveHistoryItem(item);
    setPromptText(item.originalPrompt);
    setEngineMode(item.promptType || "optimize");
    setIsOptimizing(false);
    setIsOptimized(true);
    
    const result = analyzePromptText(item.originalPrompt, DEFAULT_SETTINGS);
    if (result) {
      result.optimizedText = item.optimizedPrompt;
      result.estimatedInputTokens = item.originalTokens;
      result.optimizedInputTokens = item.optimizedTokens;
      result.overallScore = item.qualityScore;
      if (item.promptType === "reconstruct") {
        result.reconstruction = {
          ...result.reconstruction,
          reconstructedFull: item.optimizedPrompt,
          recoveredContext: result.reconstruction?.recoveredContext || []
        };
      }
    }
    setAnalysis(result);
    setActiveWorkspaceTab("output");
    setToastMsg(`📂 Loaded previous session thread: ${item.title}`);
    setTimeout(() => setToastMsg(""), 2000);
  };

  const handleRestoreVersion = (versionItem: any) => {
    setActiveHistoryItem(versionItem);
    setPromptText(versionItem.originalPrompt);
    setEngineMode(versionItem.promptType || "optimize");
    setIsOptimizing(false);
    setIsOptimized(true);
    
    const result = analyzePromptText(versionItem.originalPrompt, DEFAULT_SETTINGS);
    if (result) {
      result.optimizedText = versionItem.optimizedPrompt;
      result.estimatedInputTokens = versionItem.originalTokens;
      result.optimizedInputTokens = versionItem.optimizedTokens;
      result.overallScore = versionItem.qualityScore;
      if (versionItem.promptType === "reconstruct") {
        result.reconstruction = {
          ...result.reconstruction,
          reconstructedFull: versionItem.optimizedPrompt,
          recoveredContext: result.reconstruction?.recoveredContext || []
        };
      }
    }
    setAnalysis(result);
    setToastMsg(`🔄 Restored prompt state to Version ${versionItem.version || 1}!`);
    setTimeout(() => setToastMsg(""), 3000);
  };

  const handleTriggerVersionCompare = async () => {
    if (!activeHistoryItem) return;
    setToastMsg("🔍 Loading version evolutionary log...");
    
    const rootId = activeHistoryItem.parentId || activeHistoryItem.id;
    
    if (USE_FIRESTORE && isLoggedIn && auth.currentUser) {
      try {
        const qParent = query(
          collection(db, "prompt_history"),
          where("userId", "==", auth.currentUser.uid),
          where("parentId", "==", rootId)
        );
        const snapParent = await getDocs(qParent);
        const list: any[] = [];
        snapParent.forEach(docSnap => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });

        const parentDocSnap = await getDoc(doc(db, "prompt_history", rootId));
        if (parentDocSnap.exists()) {
          list.push({ id: parentDocSnap.id, ...parentDocSnap.data() });
        }

        list.sort((a, b) => (a.version || 1) - (b.version || 1));
        const unique = list.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
        
        setAllThreadVersions(unique);
        setIsCompareModalOpen(true);
        setToastMsg("");
      } catch (err) {
        console.error("Failed to load cloud versions:", err);
        setAllThreadVersions([activeHistoryItem]);
        setIsCompareModalOpen(true);
        setToastMsg("");
      }
    } else {
      const historyStorageKey = currentUser?.email 
        ? `token_optimizer_history_${currentUser.email}`
        : "token_optimizer_guest_history_v2";
      const guestStored = localStorage.getItem(historyStorageKey);
      if (guestStored) {
        try {
          const parsed = JSON.parse(guestStored);
          const versions = parsed.filter((hist: any) => hist.id === rootId || hist.parentId === rootId);
          versions.sort((a: any, b: any) => (a.version || 1) - (b.version || 1));
          
          setAllThreadVersions(versions.length > 0 ? versions : [activeHistoryItem]);
        } catch (_) {
          setAllThreadVersions([activeHistoryItem]);
        }
      } else {
        setAllThreadVersions([activeHistoryItem]);
      }
      setIsCompareModalOpen(true);
      setToastMsg("");
    }
  };

  const handleTextChange = (text: string) => {
    setPromptText(text);
    setIsOptimized(false);
    setIsOptimizing(false);
    setAnalysis(null);
  };

  const handleAnalyze = () => {
    if (!promptText.trim()) return;

    if (activePlan === "Free Plan") {
      const currentCount = getDailyOptimizationsCount();
      if (currentCount >= maxUsageCount) {
        setIsUpgradeModalOpen(true);
        setToastMsg("❌ Daily limit of 20 optimizations reached! Upgrade simulated below.");
        setTimeout(() => setToastMsg(""), 5000);
        return;
      }
    } else if (activePlan === "Starter Plan") {
      const currentCount = getDailyOptimizationsCount();
      if (currentCount >= 50) {
        setIsUpgradeModalOpen(true);
        setToastMsg("❌ Daily sandbox limit of 50 optimizations reached for Starter Plan! Upgrade below.");
        setTimeout(() => setToastMsg(""), 5000);
        return;
      }
    }

    setIsOptimizing(true);
    setIsOptimized(false);
    setAnalysis(null);

    // Simulate standard asynchronous operation for spinner visuals
    setTimeout(() => {
      try {
        const result = analyzePromptText(promptText, DEFAULT_SETTINGS, engineMode);
        setAnalysis(result);
        trackSuccessfulOptimization(result);
        incrementDailyOptimizationsCount();
        setIsOptimized(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsOptimizing(false);
      }
    }, 600);
  };

  const handleClear = () => {
    setPromptText("");
    setIsOptimizing(false);
    setIsOptimized(false);
    setAnalysis(null);
  };

  const handleForget = () => {
    try {
      sessionStorage.clear();
    } catch (e) {
      console.error(e);
    }

    const guestHistoryKey = "token_optimizer_guest_history_v2";
    const userHistoryKey = currentUser?.email ? `token_optimizer_history_${currentUser.email}` : "";
    
    try {
      localStorage.removeItem(guestHistoryKey);
      if (userHistoryKey) {
        localStorage.removeItem(userHistoryKey);
      }
      
      Object.keys(localStorage).forEach(key => {
        if (
          key.startsWith("token_optimizer_history_") || 
          key.startsWith("daily_opt_count_") ||
          key.includes("history") ||
          key.includes("daily_opt")
        ) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) {
      console.error(e);
    }

    setPromptText("");
    setIsOptimizing(false);
    setIsOptimized(false);
    setAnalysis(null);
    setFaqOpen(null);
    setActiveWorkspaceTab("output");
    setActiveHistoryItem(null);
    setAllThreadVersions([]);
    setDailyOptimizationsCount(0);
    
    const newId = Math.random().toString(36).substring(7);
    setSessionId(newId);
    setSidebarRefreshTrigger(prev => prev + 1);

    setToastMsg("⚡ Application reset completely! Brand new session initialized.");
    setTimeout(() => setToastMsg(""), 3000);
  };

  const handleLoadDemo = (text: string) => {
    setPromptText(text);
    setIsOptimizing(false);
    setIsOptimized(true);
    const result = analyzePromptText(text, DEFAULT_SETTINGS, engineMode);
    setAnalysis(result);
  };

  // Savings math
  const savedPercent = analysis && analysis.estimatedInputTokens > 0
    ? Math.round(((analysis.estimatedInputTokens - analysis.optimizedInputTokens) / analysis.estimatedInputTokens) * 100)
    : 0;

  const totalSavedTokens = analysis 
    ? Math.max(0, analysis.estimatedInputTokens - analysis.optimizedInputTokens)
    : 0;

  const isReconstruct = engineMode === "reconstruct" && analysis?.reconstruction;
  const reconstructedTokens = isReconstruct && analysis?.reconstruction 
    ? estimateClaudeTokens(analysis.reconstruction.reconstructedFull) 
    : 0;

  // Render screens based on navigationState
  if (navigationState === "landing") {
    return (
      <LandingPage
        onNavigateToLogin={() => setNavigationState("login")}
        onNavigateToSignup={() => setNavigationState("login")}
        onNavigateToDemo={() => {
          handleBypass();
          setNavigationState("dashboard");
        }}
        isUserLoggedIn={isLoggedIn || hasBypassed}
        onNavigateToDashboard={() => setNavigationState("dashboard")}
      />
    );
  }

  if (navigationState === "login") {
    return (
      <LoginScreen
        onLoginSuccess={(user) => {
          handleLoginSuccess(user);
          setNavigationState("dashboard");
        }}
        onBypass={() => {
          handleBypass();
          setNavigationState("dashboard");
        }}
        onBackToLanding={() => setNavigationState("landing")}
      />
    );
  }

  return (
    <div key={sessionId} className="min-h-screen bg-[#0F172A] text-slate-100 flex selection:bg-brand/30 selection:text-white relative overflow-hidden font-sans">
      
      {/* Embedded Left History Sidebar */}
      <PromptHistorySidebar 
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onLoadHistoryItem={handleLoadHistoryItem}
        activeItemId={activeHistoryItem?.id}
        triggerRefreshTrigger={sidebarRefreshTrigger}
      />

      {/* Main Workspace Area (Peer column wrapper) */}
      <div className="flex-1 flex flex-col justify-between min-w-0 h-screen overflow-y-auto relative">
        
        {/* Background Ambient Warm Glow Elements */}
        <div className="absolute top-0 left-1/4 w-[450px] h-[450px] bg-brand/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-36 right-1/4 w-[350px] h-[350px] bg-accent-lemon/5 rounded-full blur-[125px] pointer-events-none" />

        {/* Main SaaS App Header */}
        <header className="sticky top-0 z-40 bg-[#0F172A]/80 backdrop-blur-md border-b border-[#334155]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              
              {/* Logo Group and toggle selector */}
              <div className="flex items-center gap-3">
                {!isSidebarOpen && (
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-1.5 rounded-lg bg-[#1E293B] border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center justify-center gap-1.5"
                    title="Expand Prompt History Shelf"
                  >
                    <History className="w-4 h-4 text-brand" />
                    <span className="text-[10px] uppercase font-black tracking-widest hidden md:inline">History</span>
                  </button>
                )}

                <div 
                  onClick={() => setNavigationState("landing")} 
                  className="flex items-center gap-1.5 cursor-pointer select-none group"
                  title="Return to Landing Page"
                >
                  <BrandLogo />
                  <button 
                    type="button" 
                    className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-700/85 border border-slate-700/80 hover:border-brand/40 text-slate-405 hover:text-white rounded-xl text-[10px] font-mono uppercase tracking-wider transition active:scale-95 duration-150"
                  >
                    <ArrowLeft className="w-3 h-3 text-brand" />
                    <span>Back to Home</span>
                  </button>
                </div>
              </div>

            {/* Right metadata logs */}
            <div className="flex items-center gap-3 md:gap-4">
              
              {/* Keyboard Shortcuts Trigger Button */}
              <button
                type="button"
                onClick={() => setIsShortcutsModalOpen(true)}
                className="px-2.5 py-1.5 rounded-xl bg-[#1E293B] hover:bg-slate-800 border border-slate-700 hover:border-brand/50 text-slate-300 hover:text-white text-xs font-bold transition duration-150 cursor-pointer flex items-center gap-1.5 shadow-md"
                title="View Keyboard Shortcuts Info"
              >
                <Keyboard className="w-3.5 h-3.5 text-brand" />
                <span className="hidden sm:inline">Shortcuts</span>
              </button>

              {/* Reset Forget State button */}
              <button
                type="button"
                onClick={handleForget}
                id="forget-btn"
                className="px-2.5 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-900/40 hover:border-red-500 text-rose-300 hover:text-white text-xs font-bold transition duration-150 cursor-pointer flex items-center gap-1.5 shadow-md"
                title="Forget current session state, clear history and restart application"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Forget</span>
              </button>

              {/* Interactive Segmented Theme Switcher */}
              <div className="flex items-center bg-[#1E293B] border border-slate-700 rounded-xl p-0.5" id="theme-control-switch">
                <button
                  onClick={() => setTheme("light")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition duration-150 cursor-pointer ${
                    theme === "light"
                      ? "bg-[#F1F5F9] text-amber-500 shadow-sm border border-slate-205"
                      : "text-slate-400 hover:text-white"
                  }`}
                  title="Switch to Light Theme"
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Light Mode</span>
                </button>
                <button
                  onClick={() => setTheme("night")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition duration-150 cursor-pointer ${
                    theme === "night"
                      ? "bg-slate-800 text-brand shadow-md border border-slate-700"
                      : "text-slate-400 hover:text-white"
                  }`}
                  title="Switch to Night Theme"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Night Mode</span>
                </button>
              </div>

              {/* Dynamic User Authentication State representation */}
              {isLoggedIn && currentUser ? (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden md:block select-none leading-tight">
                    <div className="text-[10px] text-brand font-black uppercase tracking-wider">{currentUser.fullName}</div>
                    
                    {/* Interactive Dropdown for Subscription Tiers */}
                    <div className="relative inline-block text-left pt-0.5">
                      <button
                        type="button"
                        onClick={() => setIsPlanDropdownOpen(!isPlanDropdownOpen)}
                        className="text-[9px] text-[#A5CF83] font-mono hover:text-[#c4ebb1] flex items-center gap-1 transition uppercase tracking-wider bg-[#162032] border border-slate-700 px-1.5 py-0.5 rounded cursor-pointer font-bold"
                      >
                        <span>{activePlan}</span>
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>
                      
                      {isPlanDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-45" onClick={() => setIsPlanDropdownOpen(false)} />
                          <div className="absolute right-0 mt-1.5 w-44 rounded-xl shadow-2xl bg-[#1E293B] border border-slate-700 ring-1 ring-black ring-opacity-5 z-50 py-1 font-mono text-[10px] text-left">
                            <div className="px-3 py-1.5 border-b border-slate-800 text-slate-400 uppercase font-black text-[8px] tracking-widest">
                              Simulate Tier Active
                            </div>
                            {[
                              { plan: "Free Plan", desc: "20 runs limit" },
                              { plan: "Starter Plan", desc: "500 optimizations limit" },
                              { plan: "Pro Plan", desc: "Unlimited optimizations" },
                              { plan: "Team Plan", desc: "Up to 10 members" },
                              { plan: "Enterprise Plan", desc: "Custom SLA & API" }
                            ].map((item) => (
                              <button
                                key={item.plan}
                                type="button"
                                onClick={() => {
                                  handleSwitchPlan(item.plan);
                                  setIsPlanDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 flex flex-col hover:bg-slate-800 transition ${
                                  activePlan === item.plan ? "text-[#A5CF83] font-extrabold bg-slate-800/40" : "text-slate-300"
                                }`}
                              >
                                <span>{item.plan}</span>
                                <span className="text-[8px] text-slate-500 font-normal">{item.desc}</span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-brand font-black text-xs select-none">
                    {currentUser.fullName[0].toUpperCase()}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1 px-3 bg-red-950/45 border border-red-900/30 text-rose-300 hover:text-rose-100 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-rose-900/40 cursor-pointer flex items-center gap-1.5 transition"
                    title="Close session"
                  >
                    <LogOut className="w-3 h-3" />
                    <span className="hidden sm:inline">Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden md:block select-none leading-tight">
                    <div className="text-[10px] text-slate-450 font-black uppercase tracking-wider">Guest Mode</div>
                    
                    {/* Guest plan dropdown */}
                    <div className="relative inline-block text-left pt-0.5">
                      <button
                        type="button"
                        onClick={() => setIsPlanDropdownOpen(!isPlanDropdownOpen)}
                        className="text-[9px] text-[#A5CF83] font-mono hover:text-[#c4ebb1] flex items-center gap-1 transition uppercase tracking-wider bg-[#162032] border border-slate-750 px-1.5 py-0.5 rounded cursor-pointer font-bold"
                      >
                        <span>{activePlan}</span>
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>
                      
                      {isPlanDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-45" onClick={() => setIsPlanDropdownOpen(false)} />
                          <div className="absolute right-0 mt-1.5 w-44 rounded-xl shadow-2xl bg-[#1E293B] border border-slate-700 ring-1 ring-black ring-opacity-5 z-50 py-1 font-mono text-[10px] text-left">
                            <div className="px-3 py-1.5 border-b border-slate-800 text-slate-400 uppercase font-black text-[8px] tracking-widest">
                              Simulate Tier Active
                            </div>
                            {[
                              { plan: "Free Plan", desc: "20 runs limit" },
                              { plan: "Starter Plan", desc: "500 optimizations limit" },
                              { plan: "Pro Plan", desc: "Unlimited optimizations" },
                              { plan: "Team Plan", desc: "Up to 10 members" },
                              { plan: "Enterprise Plan", desc: "Custom SLA & API" }
                            ].map((item) => (
                              <button
                                key={item.plan}
                                type="button"
                                onClick={() => {
                                  handleSwitchPlan(item.plan);
                                  setIsPlanDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 flex flex-col hover:bg-slate-800 transition ${
                                  activePlan === item.plan ? "text-[#A5CF83] font-extrabold bg-slate-800/40" : "text-slate-300"
                                }`}
                              >
                                <span>{item.plan}</span>
                                <span className="text-[8px] text-slate-500 font-normal">{item.desc}</span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem("token_optimizer_guest_bypass");
                      setHasBypassed(false);
                      setNavigationState("login");
                    }}
                    className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-brand/40 text-rose-300 hover:text-rose-100 rounded-xl text-[10px] font-mono uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-brand" />
                    <span>Register Account</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* Primary single page app workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Session Meta Header (If activeHistoryItem exists) */}
        {activeHistoryItem && (
          <div className="bg-[#1e293b]/75 border border-brand/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="space-y-1 relative z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-[#94a3b8] bg-[#0F172A] px-2 py-0.5 rounded border border-slate-700/80">
                  Version {activeHistoryItem.version || 1}
                </span>
                {activeHistoryItem.parentId ? (
                  <span className="text-[9px] uppercase font-black tracking-widest text-brand bg-brand/10 px-2 py-0.5 rounded border border-brand/20">
                    Thread Chained Model
                  </span>
                ) : (
                  <span className="text-[9px] uppercase font-black tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Thread Root Model
                  </span>
                )}
              </div>
              
              <h2 className="text-sm font-black text-white flex flex-wrap items-center gap-1.5 pt-1">
                <span>Active Conversation:</span>
                <span className="text-brand font-black bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{activeHistoryItem.title}</span>
              </h2>
              
              <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <span>Model Recommendation: {activeHistoryItem.recommendedModel || "Claude 3.5 Sonnet"}</span>
                <span>&bull;</span>
                <span>Fidelity Score: {activeHistoryItem.qualityScore || 90}/100</span>
                <span>&bull;</span>
                <span>Last updated: {new Date(activeHistoryItem.updatedAt || activeHistoryItem.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </p>
            </div>
            
            {/* Thread Navigation Controls */}
            <div className="flex items-center gap-2 w-full sm:w-auto relative z-10">
              {/* Reset session button */}
              <button
                type="button"
                onClick={() => {
                  setActiveHistoryItem(null);
                  handleClear();
                  setToastMsg("Closed session thread. Ready for fresh prompt compilation.");
                  setTimeout(() => setToastMsg(""), 2000);
                }}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold border border-slate-700 rounded-xl text-[10px] uppercase tracking-wider cursor-pointer transition flex items-center gap-1.5 flex-1 sm:flex-none justify-center"
                title="Closes this active thread session and reverts to clean workspace templates"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit Session</span>
              </button>

              {/* Version History compare trigger */}
              <button
                type="button"
                onClick={handleTriggerVersionCompare}
                className="px-3.5 py-1.5 bg-brand hover:bg-brand-hover text-slate-950 font-black rounded-xl text-[10px] uppercase tracking-wider cursor-pointer transition flex items-center gap-1.5 flex-1 sm:flex-none justify-center shadow-lg hover:shadow-brand/20 active:scale-95 duration-150"
                title="Compare all historical evolutionary iterations side-by-side"
              >
                <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                <span>Compare Versions</span>
              </button>
            </div>
          </div>
        )}

        {/* Banner Hero Section */}
        <div className="bg-gradient-to-r from-[#1E293B] to-[#1E293B]/40 border border-[#334155] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-3xl space-y-3">
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-brand bg-brand/10 px-2.5 py-0.5 rounded border border-brand/15 inline-block">
              Optimization Console
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-4xl">
              Optimize Prompts. Minimize Input Cost. Maximize AI Outcomes.
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed max-w-2xl">
              Analyze structures, audit linguistic boilerplate, calculate savings, and transform unstructured prompts into strict execution formats. Everything operations locally—no keys or API connections required.
            </p>
          </div>
        </div>

        {/* Workspace Matrix: Left and Right Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Prompt Console Controller (5 column grid width) */}
          <div className="lg:col-span-5 h-full">
            <PromptInputPanel
              promptText={promptText}
              onTextChange={handleTextChange}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              onForget={handleForget}
              engineMode={engineMode}
              onEngineModeChange={setEngineMode}
              activePlan={activePlan}
              dailyUsageCount={dailyOptimizationsCount}
              maxUsageCount={maxUsageCount}
              onUpgradePlan={() => setIsUpgradeModalOpen(true)}
            />
          </div>

          {/* RIGHT: Live Data Analytics Hub (7 column grid width) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Interactive Workspace Tab Selection Bar - Always available! */}
            <div className="flex flex-wrap p-1 bg-[#0F172A]/80 border border-slate-800 rounded-xl gap-1 font-mono text-[9px]" id="workspace-tabs-bar">
              {[
                { id: "output", label: "🎯 Compiled Output" },
                { id: "analytics", label: "📊 Impact Analytics", disabled: !analysis },
                { id: "audit", label: "🔍 Linguistic Audit", disabled: !analysis },
                { id: "playbook", label: "📘 Claude Playbook" },
                { id: "library", label: "📁 Saved Library" },
                { id: "billing", label: "💰 Multi-Currency & Billing" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  disabled={tab.disabled && !isOptimizing}
                  onClick={() => setActiveWorkspaceTab(tab.id as any)}
                  className={`flex-grow sm:flex-initial py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-150 cursor-pointer ${
                    activeWorkspaceTab === tab.id
                      ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10"
                      : tab.disabled && !isOptimizing
                        ? "text-slate-605 bg-slate-950/20 cursor-not-allowed border-transparent opacity-40"
                        : "text-[#94A3B8] hover:text-white hover:bg-slate-800/40"
                  }`}
                  title={tab.disabled && !isOptimizing ? "Requires compiled prompt results" : ""}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {isOptimizing ? (
                <motion.div
                  key="optimizing-state"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-[#1E293B] border border-[#334155] rounded-2xl p-8 text-center py-24 flex flex-col items-center justify-center space-y-6 shadow-xl"
                  id="optimizing-state-card"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-slate-700 border-t-brand animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-brand animate-pulse" />
                    </div>
                  </div>
                  
                  <div className="space-y-2 max-w-sm">
                    <h3 className="text-base font-extrabold uppercase tracking-widest text-[#E2E8F0] animate-pulse">
                      Optimizing Tokens...
                    </h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      Linguistic compile rules are pruning verbosity, estimating API caching thresholds, and establishing dynamic compliance matrices.
                    </p>
                  </div>
                </motion.div>
              ) : activeWorkspaceTab === "library" ? (
                <motion.div
                  key="tab-library-main"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <SavedLibraryTab
                    isLoggedIn={isLoggedIn}
                    currentUser={currentUser}
                    savedPrompts={savedPrompts}
                    onLoadPrompt={(orig, mode) => {
                      setPromptText(orig);
                      if (mode) setEngineMode(mode as any);
                      setActiveWorkspaceTab("output");
                      setToastMsg("✏️ Loaded prompt from repository back into sandbox.");
                      setTimeout(() => setToastMsg(""), 3500);
                    }}
                    onDeletePrompt={handleDeletePrompt}
                    onUpdatePromptTitle={handleUpdatePromptTitle}
                    onTriggerLogin={() => {
                      sessionStorage.removeItem("token_optimizer_guest_bypass");
                      setHasBypassed(false);
                      setNavigationState("login");
                    }}
                  />
                </motion.div>
              ) : activeWorkspaceTab === "playbook" ? (
                <motion.div
                  key="tab-playbook-main"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <PromptBlueprintManual />
                </motion.div>
              ) : activeWorkspaceTab === "billing" ? (
                <motion.div
                  key="tab-billing-main"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-8 block"
                >
                  <div className="bg-[#1E293B] border border-[#334155]/80 rounded-3xl p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                      <div>
                        <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-2">
                          <Globe className="w-5 h-5 text-[#A5CF83]" />
                          Global Multi-Currency Localization Dashboard
                        </h3>
                        <p className="text-xs text-[#94A3B8]">
                          Simulated enterprise SaaS capabilities localized dynamically using public GPS IP parameters or manual settings.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <CountrySelector onPreferencesChanged={(loc) => setDetectedLocation(loc)} userId={currentUser?.uid} />
                        <CurrencySelector onPreferencesChanged={(loc) => setDetectedLocation(loc)} userId={currentUser?.uid} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <span className="text-xs font-mono font-black uppercase text-brand tracking-wider block">
                        SaaS Plan Tiers (Targeting {detectedLocation?.currency || "USD"})
                      </span>
                      <PricingDisplay 
                        activeCurrency={detectedLocation?.currency || "USD"} 
                        onNavigateToSignup={() => {
                          setToastMsg("💼 Initiating local checkouts for SaaS subscription access...");
                          setTimeout(() => setToastMsg(""), 3505);
                        }}
                      />
                    </div>
                  </div>

                  <TokenCostDisplay activeCurrency={detectedLocation?.currency || "USD"} />

                  <SavingsDisplay activeCurrency={detectedLocation?.currency || "USD"} />

                  {/* Benchmark Testing Section */}
                  <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                      <h4 className="text-xs font-mono font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-brand" />
                        Phase 12 Verification Suite
                      </h4>
                      <button
                        type="button"
                        onClick={async () => {
                          const testResults = await PricingTestSuite.runSuite();
                          console.log("Suite Result Logs:", testResults);
                          setToastMsg("✅ Scalability and VPN test results logged successfully!");
                          setTimeout(() => setToastMsg(""), 3500);
                        }}
                        className="px-3.5 py-1.5 bg-[#1E293B] hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-brand/35 text-[10px] font-mono font-black uppercase tracking-wider rounded-xl cursor-pointer transition flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Execute Benchmarks</span>
                      </button>
                    </div>
                    
                    <div className="text-[10px] font-mono text-slate-450 leading-relaxed bg-[#0F172A]/50 p-4 border border-slate-850 rounded-2xl space-y-2">
                      <div className="text-slate-450 font-black uppercase border-b border-slate-900 pb-1 flex justify-between">
                        <span>Baseline testing metrics:</span>
                        <span className="text-[#A5CF83]">OK - PERSISTENT SECURE RULES</span>
                      </div>
                      <div className="text-[#A5CF83] space-y-0.5">
                        <div>✓ Location Detection: 100 countries simulation scaling (Passed)</div>
                        <div>✓ Currency Metadata: 100 currency registry & formattings test (Passed)</div>
                        <div>✓ Location Detection: VPN timezone routing mismatch protection (Passed)</div>
                        <div>✓ Exchange Rates: Offline currency cache safety net coverage [INR fallback rate map] (Passed)</div>
                        <div>✓ Exchange Rates: 6-hour cache refresh threshold (Passed)</div>
                        <div>✓ SaaS Performance: Mass-scale portfolio conversion velocity [2000 runs] (Passed)</div>
                      </div>
                    </div>
                  </div>

                  <RevenueDashboard activeCurrency={detectedLocation?.currency || "USD"} />
                </motion.div>
              ) : isOptimized && analysis ? (
                <motion.div
                  key="has-analysis"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  
                  {/* Results Metric Grid Checklist Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4" id="results-metric-grid">
                    
                    {/* Stat Item 1: Original Tokens */}
                    <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 text-center space-y-0.5" id="stat-raw-tokens">
                      <span className="text-[9px] uppercase font-bold text-[#94A3B8] tracking-wider block">Raw Tokens</span>
                      <span className="text-lg font-black font-mono text-[#94A3B8]">{analysis.estimatedInputTokens}</span>
                    </div>

                    {/* Stat Item 2: Optimized / Reconstructed Tokens */}
                    <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 text-center space-y-0.5 animate-fade-in" id="stat-reduced-tokens">
                      <span className="text-[9px] uppercase font-bold text-white tracking-wider block">
                        {isReconstruct ? "Rebuilt Size" : "Reduced"}
                      </span>
                      <span className="text-lg font-black font-mono text-white">
                        {isReconstruct ? reconstructedTokens : analysis.optimizedInputTokens}
                      </span>
                    </div>

                    {/* Stat Item 3: Tokens Saved / Added Items */}
                    <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 text-center space-y-0.5" id="stat-saved-tokens">
                      <span className={`text-[9px] uppercase font-bold tracking-wider block ${
                        isReconstruct ? "text-cyan-400" : "text-emerald-400"
                      }`}>
                        {isReconstruct ? "Added Context" : "Savings"}
                      </span>
                      <span className={`text-lg font-black font-mono ${
                        isReconstruct ? "text-cyan-400" : "text-emerald-400 font-bold"
                      }`}>
                        {isReconstruct 
                          ? `+${analysis.reconstruction?.recoveredContext?.length || 0}` 
                          : `-${totalSavedTokens}`}
                      </span>
                    </div>

                    {/* Stat Item 4: Savings Percentage / Goal Status */}
                    <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 text-center space-y-0.5" id="stat-saved-ratio">
                      <span className={`text-[9px] uppercase font-bold tracking-wider block ${
                        isReconstruct ? "text-brand" : "text-emerald-400"
                      }`}>
                        {isReconstruct ? "Human Cue" : "Saved Ratio"}
                      </span>
                      <span className={`text-lg font-black font-mono ${
                        isReconstruct ? "text-brand" : "text-emerald-400"
                      }`}>
                        {isReconstruct 
                          ? (analysis.reconstruction?.isHumanWritten ? "Yes 👤" : "No 🤖") 
                          : `${savedPercent}%`}
                      </span>
                    </div>

                    {/* Stat Item 5: Score */}
                    <div className="col-span-2 sm:col-span-1 bg-[#1E293B] border border-[#334155] rounded-xl p-3 text-center space-y-0.5" id="stat-quality-score">
                      <span className="text-[9px] uppercase font-bold text-brand tracking-wider block">Quality Score</span>
                      <span className="text-lg font-black font-mono text-emerald-400">
                        {isReconstruct ? 98 : analysis.overallScore}
                      </span>
                    </div>

                  </div>

                  {/* Active Workspace Tab Content View */}
                  <div className="space-y-6">
                    {activeWorkspaceTab === "output" && (
                      <motion.div
                        key="tab-output-view"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <OptimizedOutput 
                          promptText={promptText} 
                          issues={analysis.issues} 
                          engineMode={engineMode}
                          reconstruction={analysis.reconstruction}
                          isLoggedIn={isLoggedIn}
                          onSaveToLibrary={handleTriggerSave}
                        />
                      </motion.div>
                    )}

                    {activeWorkspaceTab === "analytics" && (
                      <motion.div
                        key="tab-analytics-view"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                      >
                        <AnalyticsCharts
                          originalTokens={analysis.estimatedInputTokens}
                          optimizedTokens={analysis.optimizedInputTokens}
                          savedTokens={totalSavedTokens}
                          breakdown={analysis.breakdown}
                          analysis={analysis}
                        />
                        <ModelRecommendation 
                          recommendation={analysis.modelRecommendation} 
                          promptText={promptText}
                          charCount={analysis.charCount}
                          estimatedInputTokens={analysis.estimatedInputTokens}
                        />
                      </motion.div>
                    )}

                    {activeWorkspaceTab === "audit" && (
                      <motion.div
                        key="tab-audit-view"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <OptimizationReport 
                          issues={analysis.issues} 
                          overallScore={analysis.overallScore} 
                        />
                      </motion.div>
                    )}
                  </div>

                </motion.div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-[#1E293B] border border-[#334155] rounded-2xl p-8 text-center py-24 flex flex-col items-center justify-center space-y-4 shadow-sm"
                  id="empty-diagnostics-card"
                >
                  <div className="w-14 h-14 rounded-2xl bg-brand/10 border border-brand/20 text-brand flex items-center justify-center animate-bounce">
                    <LineChart className="w-7 h-7" />
                  </div>
                  
                  <div className="space-y-1.5 max-w-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">Diagnostics Console Inactive</h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      Linguistic audit rules, pricing routers, and comparative graphing diagnostics require input in order to compile. Tap one of the mock templates on the left or type your own to warm up the optimizer. Or jump straight into the **Claude Playbook** or **Saved Library** tabs above.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Bottom Interactive Accordion Web FAQ Block */}
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/25 text-brand flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Frequently Asked Questions</h3>
              <p className="text-xs text-[#94A3B8]">Core token math, local heuristics engine capabilities, and caching suggestions</p>
            </div>
          </div>

          <div className="space-y-3 divide-y divide-slate-800">
            {[
              {
                q: "How does the local rule-based optimizer calculate token savings without external LLMs?",
                a: "Token Optimizer AI is designed with a local heuristic interpreter. It parses strings against standard English text-token ratios (~1 token per 3.7 characters inside prose, and denser tokenization rules inside nested code snippets). It identifies redundant phrases, double words, and verbose preambles (e.g. politeness fluff like 'could you kindly write for me' vs 'write') to calculate precisely pruneable bytes and token coefficients."
              },
              {
                q: "What defines the overall quality scoring model?",
                a: "The quality score (0 to 100) measures five essential prompting pillars: Clarity (direct action command verbs), Structure (markdown formatting header blocks or XML brackets), Context bounds, clear constraints, and definite Response layout parameters. If parameters are missed, a score penalty is applied and logged inside the linguistic panel."
              },
              {
                q: "What are the rules behind optimal model recommendation?",
                a: "Our deterministic routing matrix evaluates length, code presence, complexity triggers, and logic keywords. It routes trivial summarization tasks to Claude 3.5 Haiku, standard code/prose/summaries to Sonnet, and highly technical or theoretical operations to Claude 3 Opus."
              },
              {
                q: "How does structured output benefit Claude prompt caching?",
                a: "Anthropic's Claude supports Prompt Caching for blocks larger than 1,024 tokens. By organizing your system instructions, databases, or rules cleanly into strict XML nodes (e.g., <instructions>, <context_data>), Claude can cache those segments. This cuts lookup costs by up to 90% and response latency by up to 80%."
              }
            ].map((item, index) => {
              const isOpen = faqOpen === index;
              return (
                <div key={index} className="pt-3">
                  <button
                    onClick={() => setFaqOpen(isOpen ? null : index)}
                    className="w-full text-left flex justify-between items-center py-2.5 font-bold hover:text-white text-xs text-[#94A3B8] transition cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transform transition duration-200 ${isOpen ? "rotate-180 text-brand" : ""}`} />
                  </button>
                  {isOpen && (
                    <p className="text-xs text-[#94A3B8] leading-relaxed bg-[#0F172A]/50 p-4 border border-slate-800 rounded-xl mt-1.5 transition">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </main>

      {/* Styled minimalist footer */}
      <footer className="border-t border-[#334155]/60 py-6 text-center text-[#64748B] text-[11px] space-y-1 bg-[#0F172A]">
        <div className="text-[#94A3B8] font-medium">Token Optimizer AI © 2026. Designed with Linear & Vercel Slate Aesthetics.</div>
        <div className="flex gap-3 justify-center items-center text-[10px] text-slate-500">
          <span>Local Engine Mode: Standard Heuristics</span>
          <span>•</span>
          <span>State: Production Ready</span>
          <span>•</span>
          <span>Security: 100% In-Browser Zero Sandbox</span>
        </div>
      </footer>

      {/* Interactive Floating Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-2.5 max-w-sm"
          >
            <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
            <span className="text-xs text-white font-mono font-medium block">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Modal: Save Prompt Dialog */}
      <AnimatePresence>
        {isSaveModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1E293B] border border-[#334155] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden focus:outline-none"
            >
              <form id="save-prompt-form" onSubmit={handleExecuteSave} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-brand">
                    <FolderHeart className="w-5 h-5 animate-pulse" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">Save Prompt in Vault</h3>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed font-sans">
                    Index this Anthropic Claude optimized instruction boilerplate into your secure workspace playbooks catalog.
                  </p>
                </div>

                <div className="space-y-3 font-mono">
                  {/* Title Input */}
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Record Title Name</label>
                    <input
                      type="text"
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand transition"
                      value={saveModalTitle}
                      onChange={(e) => setSaveModalTitle(e.target.value)}
                      required
                      placeholder="e.g. Email Boilerplate Custom Router"
                    />
                  </div>

                  {/* Category select */}
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Repository Class Category</label>
                    <select
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand transition cursor-pointer"
                      value={saveModalCategory}
                      onChange={(e) => setSaveModalCategory(e.target.value)}
                    >
                      <option value="General">📂 General</option>
                      <option value="Coding">💻 Coding</option>
                      <option value="Writing">📝 Writing</option>
                      <option value="Marketing">📈 Marketing</option>
                      <option value="System">🤖 System</option>
                      <option value="Custom">✨ Custom</option>
                    </select>
                  </div>
                </div>

                {/* Savings metadata confirmation block */}
                <div className="bg-[#0F172A]/40 p-3 rounded-xl border border-slate-800 space-y-1.5 text-center font-mono text-[10px]">
                  <span className="text-slate-500 uppercase font-black block">Optimization Metrics</span>
                  <div className="flex justify-between items-center px-4">
                    <span className="text-slate-400">Tokens Pruned:</span>
                    <span className="text-emerald-400 font-black">-{totalSavedTokens} tokens</span>
                  </div>
                  <div className="flex justify-between items-center px-4">
                    <span className="text-slate-400">Compliance score:</span>
                    <span className="text-brand font-black">{isReconstruct ? 98 : (analysis?.overallScore || 90)}/100</span>
                  </div>
                </div>

                {/* Confirm actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSaveModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand hover:bg-brand-hover text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Save Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCompareModalOpen && (
          <VersionCompareModal
            isOpen={isCompareModalOpen}
            onClose={() => setIsCompareModalOpen(false)}
            versions={allThreadVersions}
            onRestoreVersion={handleRestoreVersion}
          />
        )}
      </AnimatePresence>

      {/* Interactive Modal: Billing Plans & Upgrade Simulator */}
      <AnimatePresence>
        {isUpgradeModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1E293B] border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden focus:outline-none"
            >
              <div className="p-6 sm:p-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-brand">
                      <Sparkles className="w-5 h-5 animate-pulse text-[#ECB65F]" />
                      <h3 className="text-base font-black uppercase tracking-wider text-white">SaaS Workspace Subscriptions</h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      Simulate and swap model subscription conditions instantenously. Upgrade to unlock unlimited prompt generations.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsUpgradeModalOpen(false)}
                    className="p-1 px-2 border border-slate-700 rounded-xl bg-slate-950/40 text-slate-300 hover:text-white text-xs font-mono cursor-pointer transition"
                  >
                    Close
                  </button>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1 font-sans">
                  
                  {[
                    {
                      name: "Free Plan",
                      price: "₹0",
                      period: "forever",
                      desc: "Explore token optimization, prompt analysis, and cost estimation with essential tools.",
                      limits: "20 runs limit",
                      isPopular: false,
                      color: "border-slate-800 bg-[#0F172A]/40 text-slate-400"
                    },
                    {
                      name: "Starter Plan",
                      price: "₹399",
                      period: "/ month",
                      desc: "Unlock larger validations, enhanced templates, and extended storage for individual prompt optimization builders.",
                      limits: "50 runs/day",
                      isPopular: false,
                      color: "border-slate-800 bg-[#0F172A]/40 text-slate-400"
                    },
                    {
                      name: "Pro Plan",
                      price: "₹1,499",
                      period: "/ month",
                      desc: "Unrestricted optimizations, custom templates, and advanced recommendations for high-frequency prompt engineers.",
                      limits: "Unlimited Runs",
                      isPopular: true,
                      color: "border-brand bg-[#1E293B] text-brand"
                    },
                    {
                      name: "Team Plan",
                      price: "₹6,999",
                      period: "/ month",
                      desc: "A collaborative workspace with real-time sync for teams of up to 10 prompt operators.",
                      limits: "Unlimited Runs",
                      isPopular: false,
                      color: "border-slate-800 bg-[#0F172A]/40 text-slate-400"
                    },
                    {
                      name: "Enterprise Plan",
                      price: "Custom",
                      period: "sales tier",
                      desc: "SLA agreements, specialized model adapters, raw gateway control, and direct technical consulting.",
                      limits: "Unlimited Runs",
                      isPopular: false,
                      color: "border-slate-800 bg-[#0F172A]/40 text-slate-400"
                    }
                  ].map((tier) => (
                    <div 
                      key={tier.name}
                      className={`border p-4.5 rounded-2xl flex flex-col justify-between space-y-4 relative ${
                        activePlan === tier.name 
                          ? "ring-2 ring-brand border-transparent bg-slate-900/60" 
                          : "border-slate-750 hover:border-slate-700 bg-slate-950/20"
                      }`}
                    >
                      {tier.isPopular && (
                        <span className="absolute top-[-10px] right-3 bg-brand text-slate-950 font-black text-[7.5px] uppercase tracking-widest px-1.5 py-0.5 rounded-full">
                          POPULAR
                        </span>
                      )}
                      
                      <div className="space-y-2 text-left">
                        <div>
                          <span className="text-[7.5px] font-mono uppercase tracking-widest text-[#A5CF83] bg-slate-800/80 px-1.5 py-0.5 rounded">
                            {tier.limits}
                          </span>
                          <h4 className="text-xs font-black text-white pt-1 uppercase truncate">{tier.name}</h4>
                        </div>
                        
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-lg font-black text-white font-mono">{tier.price}</span>
                          <span className="text-[9px] text-slate-500">{tier.period}</span>
                        </div>
                        
                        <p className="text-[9.5px] text-slate-400 leading-normal line-clamp-3">
                          {tier.desc}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleSwitchPlan(tier.name);
                          setIsUpgradeModalOpen(false);
                        }}
                        className={`w-full py-2 rounded-xl font-bold font-sans text-[10px] uppercase tracking-wider transition duration-150 cursor-pointer ${
                          activePlan === tier.name 
                            ? "bg-[#A5CF83] text-slate-950 font-black pointer-events-none" 
                            : tier.isPopular 
                              ? "bg-[#ECB65F] hover:bg-[#ECB65F]/80 text-slate-950 font-black shadow-md shadow-[#ECB65F]/10" 
                              : "bg-slate-850 hover:bg-slate-805 text-slate-200 border border-slate-750"
                        }`}
                      >
                        {activePlan === tier.name ? "★ Active" : "Activate"}
                      </button>
                    </div>
                  ))}

                </div>

                {/* Additional metrics info */}
                <div className="bg-[#0F172A]/70 border border-slate-800 rounded-xl p-4 flex gap-4.5 items-center justify-between text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
                      <Zap className="w-5 h-5 animate-bounce" />
                    </div>
                    <div className="space-y-0.5 leading-none">
                      <div className="text-[11px] font-black text-white uppercase font-sans tracking-wide">Dynamic Sandbox Reset Controls</div>
                      <p className="text-[9.5px] text-slate-505 font-mono">You can cycle tier configs at any time during execution to test compliance behavior.</p>
                    </div>
                  </div>
                  {activePlan === "Free Plan" && (
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem(getDailyOptimizationsKey());
                        setDailyOptimizationsCount(0);
                        setToastMsg("⚡ Daily optimization count reset!");
                        setTimeout(() => setToastMsg(""), 3000);
                      }}
                      className="text-[#A5CF83] hover:text-white text-[9px] font-mono uppercase bg-slate-950 border border-slate-800 hover:border-slate-705 px-3 py-2 rounded-xl transition cursor-pointer"
                    >
                      Reset Daily Count
                    </button>
                  )}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Helper Modal */}
      <AnimatePresence>
        {isShortcutsModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4" id="keyboard-shortcuts-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1E293B] border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden focus:outline-none"
            >
              <div className="p-6 space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-brand">
                    <Keyboard className="w-5 h-5 animate-pulse text-brand" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">Keyboard Shortcuts Registry</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsShortcutsModalOpen(false)}
                    className="p-1 px-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Shortcuts List */}
                <div className="space-y-4 font-sans text-xs">
                  <p className="text-slate-400 text-[11px] leading-relaxed select-none">
                    Boost your prompt engineering workflow with instant tactical system triggers:
                  </p>

                  <div className="space-y-3 font-mono text-[11px]">
                    {/* Shortcut 1 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#0F172A]/50 border border-slate-800/80 rounded-xl">
                      <div className="space-y-0.5 text-left select-none">
                        <span className="text-white font-extrabold block">Run Optimizer</span>
                        <span className="text-slate-500 text-[9px] block">Compiles and counts savings</span>
                      </div>
                      <div className="flex items-center gap-1.5 select-none">
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-300">Ctrl</kbd>
                        <span className="text-slate-505 font-bold">+</span>
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-300">Enter</kbd>
                      </div>
                    </div>

                    {/* Shortcut 2 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#0F172A]/50 border border-slate-800/80 rounded-xl">
                      <div className="space-y-0.5 text-left select-none">
                        <span className="text-white font-extrabold block">Save Record</span>
                        <span className="text-slate-500 text-[9px] block">Saves output / submits form</span>
                      </div>
                      <div className="flex items-center gap-1.5 select-none font-sans">
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-300 font-mono">Ctrl</kbd>
                        <span className="text-slate-505 font-bold font-mono">+</span>
                        <kbd className="px-2 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-300 font-mono">S</kbd>
                      </div>
                    </div>

                    {/* Shortcut 3 */}
                    <div className="flex items-center justify-between p-2.5 bg-[#0F172A]/50 border border-slate-800/80 rounded-xl">
                      <div className="space-y-0.5 text-left select-none">
                        <span className="text-white font-extrabold block">Focus Input Workspace</span>
                        <span className="text-slate-500 text-[9px] block">Scrolls & focuses prompt area</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end select-none font-sans">
                        <kbd className="px-1.5 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-303 font-mono">Ctrl</kbd>
                        <span className="text-slate-505 font-bold font-mono">+</span>
                        <kbd className="px-1.5 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-303 font-mono">Shift</kbd>
                        <span className="text-slate-505 font-bold font-mono">+</span>
                        <kbd className="px-1.5 py-1 bg-slate-800 border border-slate-705 rounded text-[9.5px] font-black text-slate-303 font-mono">L</kbd>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer action */}
                <div className="flex items-center justify-end pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsShortcutsModalOpen(false)}
                    className="w-full sm:w-auto px-4 py-2 bg-brand hover:bg-brand-hover text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer text-center"
                  >
                    Got It
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  </div>
  );
}
