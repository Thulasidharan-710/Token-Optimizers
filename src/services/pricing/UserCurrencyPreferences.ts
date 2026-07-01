import { UserCurrencyPreferences, LocationDetectionResult } from "../../types/pricing";
import { LocationDetectionService } from "./LocationDetectionService";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";

export class UserPreferencesManager {
  private static STORAGE_KEY = "user_currency_preferences";

  /**
   * Loads merged preferences, prioritizing local cache first.
   */
  public static getLocalPreferences(): UserCurrencyPreferences {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        // Suppress parsing anomaly
      }
    }
    return {
      autoDetect: true,
    };
  }

  /**
   * Resolves the current location metadata considering overrides or automatic detection states.
   */
  public static async resolveActiveLocation(userId?: string | null): Promise<LocationDetectionResult> {
    const prefs = this.getLocalPreferences();
    return LocationDetectionService.detect(userId, prefs);
  }

  /**
   * Save user currency preference choices locally and sync to the cloud Firestore.
   */
  public static async savePreferences(
    prefs: UserCurrencyPreferences,
    userId?: string | null
  ): Promise<void> {
    // 1. Persist to localStorage
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(prefs));

    // 2. Synchronize to Firestore
    const uid = userId || auth.currentUser?.uid;
    if (uid) {
      try {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        // Map overrides straight back to user document fields or preference docs
        const payload: Record<string, any> = {
          autoDetectCurrency: prefs.autoDetect,
          updatedAt: new Date().toISOString(),
        };

        if (prefs.manualCountryOverride) {
          payload.countryCode = prefs.manualCountryOverride;
        }
        if (prefs.manualCurrencyOverride) {
          payload.currency = prefs.manualCurrencyOverride;
        }

        if (userSnap.exists()) {
          await updateDoc(userRef, payload);
        } else {
          await setDoc(userRef, payload, { merge: true });
        }

        // Also update subcollection or dedicated "currencyPreferences" collection for Phase 9
        const prefRef = doc(db, "currencyPreferences", uid);
        await setDoc(prefRef, {
          userId: uid,
          autoDetect: prefs.autoDetect,
          manualCountryOverride: prefs.manualCountryOverride || null,
          manualCurrencyOverride: prefs.manualCurrencyOverride || null,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.warn("Unable to sync preference options back to cloud store:", err);
      }
    }
  }
}
