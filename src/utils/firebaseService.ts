import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot,
  startAfter,
  getCountFromServer
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { UserProfile, SavedPrompt, AnalysisResult } from "../types";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Custom permissions error-catcher translating violations to diagnostic JSON blocks.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Permission Control Violation: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ==========================================
// 1. USER PROFILE OPERATIONS (users)
// ==========================================

export async function saveUserProfile(uid: string, profile: { email: string; fullName: string; organization?: string }) {
  const path = `users/${uid}`;
  try {
    const userDocRef = doc(db, "users", uid);
    const existing = await getDoc(userDocRef);
    
    const userPayload = {
      uid,
      email: profile.email.toLowerCase(),
      displayName: profile.fullName,
      createdAt: existing.exists() ? (existing.data().createdAt || new Date().toISOString()) : new Date().toISOString(),
      subscriptionPlan: existing.exists() ? (existing.data().subscriptionPlan || "Free Plan") : "Free Plan",
      totalTokensSaved: existing.exists() ? (existing.data().totalTokensSaved || 0) : 0,
      promptsOptimized: existing.exists() ? (existing.data().promptsOptimized || 0) : 0,
    };
    
    await setDoc(userDocRef, userPayload);
    return userPayload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string) {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, "users", uid);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data();
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

// ==========================================
// 2. PROMPT HISTORY OPERATIONS (prompt_history)
// ==========================================

export function autoGenerateTitle(promptText: string): string {
  if (!promptText) return "New Optimization";
  
  let text = promptText.trim();
  const preambles = [
    /^(can you please|could you please|please|can you|could you|i want you to|i need you to|help me|kindly|please kindly|write a|create a|make a|build a|write|create|make|build|how to|how do i|give me)\s+/i,
    /^(quick|simple|complex|detailed|short)\s+/i,
    /<role>[\s\S]*?<\/role>/i,
    /<instructions>[\s\S]*?<\/instructions>/i
  ];
  
  let modified = true;
  while (modified) {
    let oldText = text;
    for (const regex of preambles) {
      text = text.replace(regex, "");
    }
    modified = text !== oldText;
  }
  
  const firstSentence = text.split(/[.!?\n]/)[0].trim();
  if (!firstSentence) return "Custom Optimization";
  
  const words = firstSentence.split(/\s+/).slice(0, 5).join(" ");
  const titleCased = words
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
    
  let finalTitle = titleCased.replace(/[,;:]+$/, "").trim();
  
  if (finalTitle.length > 40) {
    finalTitle = finalTitle.slice(0, 37) + "...";
  }
  
  return finalTitle || "Optimized Prompt";
}

export async function savePromptHistory(userId: string, data: {
  originalPrompt: string;
  optimizedPrompt: string;
  promptType: string;
  recommendedModel: string;
  originalTokens: number;
  optimizedTokens: number;
  savedTokens: number;
  reductionPercentage: number;
  qualityScore: number;
  title?: string;
  pinned?: boolean;
  favorite?: boolean;
  archived?: boolean;
  version?: number;
  parentId?: string;
}) {
  const promptId = "history_" + Date.now();
  const path = `prompt_history/${promptId}`;
  const generatedTitle = data.title || autoGenerateTitle(data.originalPrompt);

  const payload = {
    userId,
    title: generatedTitle,
    originalPrompt: data.originalPrompt,
    optimizedPrompt: data.optimizedPrompt,
    promptType: data.promptType,
    recommendedModel: data.recommendedModel,
    originalTokens: data.originalTokens,
    optimizedTokens: data.optimizedTokens,
    savedTokens: data.savedTokens,
    reductionPercentage: data.reductionPercentage,
    qualityScore: data.qualityScore,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: data.pinned ?? false,
    favorite: data.favorite ?? false,
    archived: data.archived ?? false,
    version: data.version ?? 1,
    parentId: data.parentId ?? ""
  };

  try {
    await setDoc(doc(db, "prompt_history", promptId), payload);
    return promptId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updatePromptHistory(promptId: string, updates: Record<string, any>) {
  const path = `prompt_history/${promptId}`;
  try {
    const docRef = doc(db, "prompt_history", promptId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deletePromptHistory(promptId: string) {
  const path = `prompt_history/${promptId}`;
  try {
    const docRef = doc(db, "prompt_history", promptId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function getPromptHistoryCount(userId: string) {
  const path = "prompt_history_count";
  try {
    const q = query(
      collection(db, "prompt_history"),
      where("userId", "==", userId),
      where("archived", "==", false)
    );
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
  } catch (err) {
    // Graceful fallback to size of local lookup query
    try {
      const q = query(
        collection(db, "prompt_history"),
        where("userId", "==", userId)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (_) {
      return 0;
    }
  }
}

export async function loadPromptHistoryPage(
  userId: string,
  pageSize: number = 10,
  lastDoc: any = null
) {
  try {
    let q = query(
      collection(db, "prompt_history"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(
        collection(db, "prompt_history"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        startAfter(lastDoc),
        limit(pageSize)
      );
    }

    const snapshot = await getDocs(q);
    const items: any[] = [];
    snapshot.forEach((snap) => {
      items.push({ id: snap.id, ...snap.data() });
    });

    const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;
    return { items, lastVisible };
  } catch (err) {
    console.error("Failed to paginate prompt history from Firestore:", err);
    return { items: [], lastVisible: null };
  }
}

export async function getUserPromptHistory(userId: string, limitCount = 15) {
  const path = "prompt_history";
  try {
    const q = query(
      collection(db, "prompt_history"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const list: any[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() });
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ==========================================
// 3. OPTIMIZATION REPORTS OPERATIONS (optimization_reports)
// ==========================================

export async function saveOptimizationReport(userId: string, promptId: string, breakdown: {
  clarityScore: number;
  structureScore: number;
  efficiencyScore: number;
  modelAlignmentScore: number;
  outputControlScore: number;
  overallScore: number;
  recommendations: string[];
}) {
  const reportId = "report_" + Date.now();
  const path = `optimization_reports/${reportId}`;
  const payload = {
    userId,
    promptId,
    ...breakdown,
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, "optimization_reports", reportId), payload);
    return reportId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getUserOptimizationReports(userId: string) {
  const path = "optimization_reports";
  try {
    const q = query(
      collection(db, "optimization_reports"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const list: any[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() });
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ==========================================
// 4. SAVED PROMPTS OPERATIONS (saved_prompts)
// ==========================================

export async function createSavedPrompt(userId: string, promptData: {
  title: string;
  category: string;
  promptContent: string;
  targetModel: string;
  tags?: string[];
}) {
  const savedPromptId = "saved_" + Date.now();
  const path = `saved_prompts/${savedPromptId}`;
  const payload = {
    userId,
    title: promptData.title,
    category: promptData.category || "General",
    promptContent: promptData.promptContent,
    targetModel: promptData.targetModel || "Claude 3.5 Sonnet",
    tags: promptData.tags || [],
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, "saved_prompts", savedPromptId), payload);
    return { id: savedPromptId, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSavedPrompt(savedPromptId: string) {
  const path = `saved_prompts/${savedPromptId}`;
  try {
    await deleteDoc(doc(db, "saved_prompts", savedPromptId));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateSavedPromptTitle(savedPromptId: string, newTitle: string) {
  const path = `saved_prompts/${savedPromptId}`;
  try {
    const docRef = doc(db, "saved_prompts", savedPromptId);
    await updateDoc(docRef, { title: newTitle });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function getUserSavedPrompts(userId: string) {
  const path = "saved_prompts";
  try {
    const q = query(
      collection(db, "saved_prompts"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const list: any[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() });
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ==========================================
// 5. ANALYTICS OPERATIONS (analytics)
// ==========================================

export async function getOrCreateUserAnalytics(userId: string) {
  const path = `analytics/${userId}`;
  try {
    const docRef = doc(db, "analytics", userId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data();
    } else {
      const initialPayload = {
        userId,
        totalPromptsOptimized: 0,
        totalTokensSaved: 0,
        averageReduction: 0,
        mostUsedModel: "Claude 3.5 Sonnet",
        optimizationSuccessRate: 100,
        lastActive: new Date().toISOString()
      };
      await setDoc(docRef, initialPayload);
      return initialPayload;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function incrementUserAnalytics(userId: string, savedTokens: number, reductionPercent: number) {
  const path = `analytics/${userId}`;
  try {
    const docRef = doc(db, "analytics", userId);
    const snapshot = await getDoc(docRef);
    let totalPrompts = 1;
    let totalSaved = savedTokens;
    let avgRed = reductionPercent;

    if (snapshot.exists()) {
      const data = snapshot.data();
      totalPrompts = (data.totalPromptsOptimized || 0) + 1;
      totalSaved = (data.totalTokensSaved || 0) + savedTokens;
      avgRed = Math.round(((data.averageReduction || 0) * (totalPrompts - 1) + reductionPercent) / totalPrompts);
    }

    const payload = {
      userId,
      totalPromptsOptimized: totalPrompts,
      totalTokensSaved: totalSaved,
      averageReduction: avgRed,
      mostUsedModel: "Claude 3.5 Sonnet",
      optimizationSuccessRate: 98,
      lastActive: new Date().toISOString()
    };

    await setDoc(docRef, payload);

    // Sync also to users table metrics
    const userDocRef = doc(db, "users", userId);
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists()) {
      await updateDoc(userDocRef, {
        promptsOptimized: totalPrompts,
        totalTokensSaved: totalSaved
      });
    }

    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ==========================================
// 6. GENERAL SYSTEM TEMPLATES OPERATIONS (templates)
// ==========================================

export async function seedDefaultTemplates() {
  const path = "templates/system_default_1";
  try {
    const docRef = doc(db, "templates", "system_default_1");
    const check = await getDoc(docRef);
    if (!check.exists()) {
      await setDoc(doc(db, "templates", "system_default_1"), {
        id: "system_default_1",
        title: "SQL Query Booster",
        description: "Optimizes multi-table database interactions.",
        category: "Coding",
        promptContent: "I need to query multiple relational databases...",
        isPublic: true
      });
      await setDoc(doc(db, "templates", "system_default_2"), {
        id: "system_default_2",
        title: "SEO Article Rewriter",
        description: "Condenses duplicate content keywords efficiently.",
        category: "Writing",
        promptContent: "Transform this draft article into an search engine optimized post...",
        isPublic: true
      });
    }
  } catch (err) {
    console.warn("Silent ignore on seed constraints: ", err);
  }
}
