import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Mail, 
  Lock, 
  User, 
  Building2, 
  ArrowRight, 
  ArrowLeft,
  Eye, 
  EyeOff, 
  CheckCircle, 
  AlertCircle,
  HelpCircle,
  Cpu,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Chrome,
  Phone,
  Smartphone
} from "lucide-react";
import { UserProfile } from "../types";
import { auth } from "../firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendEmailVerification, signOut, GoogleAuthProvider, signInWithPopup, signInWithPhoneNumber, RecaptchaVerifier } from "firebase/auth";

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onBypass: () => void;
  onBackToLanding?: () => void;
}

export default function LoginScreen({ onLoginSuccess, onBypass, onBackToLanding }: LoginScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  
  // Validation status & alerts
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Phone Authentication states
  const [isPhoneAuth, setIsPhoneAuth] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);

  // Seed standard demo account to simplify reviewer checks or user onboarding
  useEffect(() => {
    const existingUsers = localStorage.getItem("token_optimizer_registered_users");
    if (!existingUsers) {
      const demoUsers = [
        {
          email: "demo@tokenoptimizer.com",
          password: "Password123!",
          fullName: "Demo Optimizer",
          organization: "AI Studio Lab",
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem("token_optimizer_registered_users", JSON.stringify(demoUsers));
    }
  }, []);

  const handleQuickFill = () => {
    setEmail("demo@tokenoptimizer.com");
    setPassword("Password123!");
    setIsRegister(false);
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Live password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, label: "None", color: "bg-slate-700" };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    switch (score) {
      case 1:
        return { score: 20, label: "Weak ⚠️", color: "bg-rose-500" };
      case 2:
        return { score: 40, label: "Moderate ⚡", color: "bg-amber-500" };
      case 3:
        return { score: 60, label: "Good 👍", color: "bg-cyan-500" };
      case 4:
        return { score: 80, label: "Strong 💪", color: "bg-emerald-500" };
      case 5:
        return { score: 100, label: "Ultimate 🔥", color: "bg-brand" };
      default:
        return { score: 10, label: "Too Short", color: "bg-rose-500" };
    }
  };

  const strength = getPasswordStrength();

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email || !password) {
      setErrorMsg("Please fill in all general credentials.");
      return;
    }

    // Email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg("Invalid email address schema.");
      return;
    }

    if (isRegister) {
      // Sign Up execution
      if (!fullName) {
        setErrorMsg("Full name is required for profile creation.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must contain at least 6 characters.");
        return;
      }
      if (!agreeTerms) {
        setErrorMsg("You must accept our standard service terms.");
        return;
      }

      createUserWithEmailAndPassword(auth, email.toLowerCase(), password)
        .then(async (userCredential) => {
          try {
            await updateProfile(userCredential.user, { displayName: fullName });
          } catch (profileErr) {
            console.error("Failed to update profile displayName", profileErr);
          }

          try {
            await sendEmailVerification(userCredential.user);
          } catch (verifyErr) {
            console.error("Failed to send verification email", verifyErr);
          }

          try {
            await signOut(auth);
          } catch (signOutErr) {
            console.error("Failed to sign out user after registration", signOutErr);
          }

          setSuccessMsg("");
          setErrorMsg("");
          setVerificationEmail(email.toLowerCase());
        })
        .catch((error) => {
          const errCode = error?.code || "";
          const errMsg = error?.message || "";
          const isNetwork = errCode === "auth/network-request-failed" || errMsg.includes("auth/network-request-failed") || errMsg.includes("network-request-failed");
          const isOperationNotAllowed = errCode === "auth/operation-not-allowed" || errMsg.includes("auth/operation-not-allowed");
          const isAlreadyInUse = errCode === "auth/email-already-in-use" || errMsg.includes("auth/email-already-in-use") || errMsg.includes("email-already-in-use");
          const isWeakPassword = errCode === "auth/weak-password" || errMsg.includes("auth/weak-password") || errMsg.includes("weak-password");

          if (isOperationNotAllowed) {
            console.warn("Email Sign-In providers are not yet activated on your Firebase project. Local Auth Sandbox bypass option is active.");
            setErrorMsg("auth-operation-not-allowed-signup");
          } else if (isNetwork) {
            console.warn("Signup network error warning:", error);
            setErrorMsg("Network request failed. Please check your internet connection.");
          } else if (isAlreadyInUse) {
            console.warn("Signup email already in use warning:", error);
            setErrorMsg("User already exists. Please sign in");
          } else if (isWeakPassword) {
            console.warn("Signup weak password warning:", error);
            setErrorMsg("Password must be at least 6 characters long.");
          } else {
            console.warn("Signup generic error warning:", error);
            setErrorMsg(error.message || "An error occurred during registration.");
          }
        });

    } else {
      // Login execution
      signInWithEmailAndPassword(auth, email.toLowerCase(), password)
        .then(async (userCredential) => {
          if (!userCredential.user.emailVerified) {
            try {
              await signOut(auth);
            } catch (signOutErr) {
              console.error("Failed to sign out on unverified login", signOutErr);
            }
            setSuccessMsg("");
            setErrorMsg("");
            setVerificationEmail(email.toLowerCase());
            return;
          }

          setSuccessMsg("Welcome back! Synchronizing login cache...");
          
          const emailName = userCredential.user.email ? userCredential.user.email.split("@")[0] : "Operator";
          const formattedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
          
          const sessionUser: UserProfile = {
            email: userCredential.user.email || email.toLowerCase(),
            fullName: userCredential.user.displayName || formattedName,
            createdAt: userCredential.user.metadata.creationTime || new Date().toISOString(),
            organization: "Team Member"
          };
          
          setTimeout(() => {
            onLoginSuccess(sessionUser);
          }, 900);
        })
        .catch((error) => {
          const errCode = error?.code || "";
          const errMsg = error?.message || "";
          const isNetwork = errCode === "auth/network-request-failed" || errMsg.includes("auth/network-request-failed") || errMsg.includes("network-request-failed");
          const isOperationNotAllowed = errCode === "auth/operation-not-allowed" || errMsg.includes("auth/operation-not-allowed");
          const isInvalidCreds = errCode === "auth/invalid-credential" || errCode === "auth/wrong-password" || errCode === "auth/user-not-found" || errMsg.includes("auth/invalid-credential") || errMsg.includes("invalid-credential") || errMsg.includes("wrong-password");

          if (isOperationNotAllowed) {
            console.warn("Email Sign-In providers are not yet activated on your Firebase project. Local Auth Sandbox bypass option is active.");
            setErrorMsg("auth-operation-not-allowed-login");
          } else if (isNetwork) {
            console.warn("Login network error warning:", error);
            setErrorMsg("Network request failed. Please check your internet connection.");
          } else if (isInvalidCreds) {
            console.warn("Login credentials warning:", error);
            setErrorMsg("Email or password is incorrect");
          } else {
            console.warn("Login error warning:", error);
            setErrorMsg("Email or password is incorrect");
          }
        });
    }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!phoneNumber) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }

    if (!/^\+[1-9]\d{5,14}$/.test(phoneNumber.trim().replace(/\s/g, ""))) {
      setErrorMsg("Phone number must be in international schema (e.g., +15555555555).");
      return;
    }

    setIsSendingCode(true);

    try {
      let verifier = (window as any).recaptchaVerifier;
      if (!verifier) {
        verifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "invisible",
          callback: () => {
             // captcha solved
          }
        });
        (window as any).recaptchaVerifier = verifier;
      }

      const result = await signInWithPhoneNumber(auth, phoneNumber.trim().replace(/\s/g, ""), verifier);
      setConfirmationResult(result);
      setSuccessMsg("A 6-digit authentication key was dispatched to your device.");
    } catch (error: any) {
      console.error("SMS Code sending failed:", error);
      const errCode = error?.code || "";
      const errMsg = error?.message || "";
      const isOperationNotAllowed = errCode === "auth/operation-not-allowed" || errMsg.includes("auth/operation-not-allowed") || errMsg.includes("region enabled") || errMsg.includes("unable to be sent") || errMsg.includes("regional");

      if (isOperationNotAllowed) {
        console.warn("SMS phone authentication not enabled or region blocked on Firebase. Enabling Local Phone Sandbox mode option.");
        setErrorMsg("auth-operation-not-allowed-phone");
      } else {
        setErrorMsg(error?.message || "Failed to dispatch SMS verification key. Please try again.");
      }

      if ((window as any).recaptchaVerifier) {
        try {
          (window as any).recaptchaVerifier.clear();
        } catch (_) {}
        (window as any).recaptchaVerifier = null;
      }
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!verificationCode) {
      setErrorMsg("Please enter the 6-digit verification code.");
      return;
    }
    
    if (!confirmationResult) {
      setErrorMsg("Session expired. Please request a new verification code.");
      return;
    }

    setIsVerifyingCode(true);

    try {
      const userCredential = await confirmationResult.confirm(verificationCode);
      setSuccessMsg("Verification complete! Authorizing credentials...");
      
      const phoneVal = userCredential.user.phoneNumber || phoneNumber;
      const emailName = phoneVal.replace("+", "");
      const sessionUser: UserProfile = {
        email: userCredential.user.email || `${emailName}@phone-auth.system`,
         fullName: userCredential.user.displayName || `Operator (${phoneVal})`,
        createdAt: userCredential.user.metadata.creationTime || new Date().toISOString(),
        organization: "Phone Authenticated Operator"
      };

      localStorage.setItem("token_optimizer_session_user", JSON.stringify(sessionUser));

      setTimeout(() => {
        onLoginSuccess(sessionUser);
      }, 900);
    } catch (error: any) {
      console.error("SMS Code resolution failed:", error);
      setErrorMsg(error?.message || "Incorrect verification code. Please try again.");
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleGoogleSignIn = () => {
    setErrorMsg("");
    setSuccessMsg("");
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
      .then((userCredential) => {
        setSuccessMsg("Welcome back! Synchronizing Google session...");
        
        const emailName = userCredential.user.email ? userCredential.user.email.split("@")[0] : "Operator";
        const formattedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
        
        const sessionUser: UserProfile = {
          email: userCredential.user.email || "",
          fullName: userCredential.user.displayName || formattedName,
          createdAt: userCredential.user.metadata.creationTime || new Date().toISOString(),
          organization: "Google Member"
        };
        
        localStorage.setItem("token_optimizer_session_user", JSON.stringify(sessionUser));
        
        setTimeout(() => {
          onLoginSuccess(sessionUser);
        }, 900);
      })
      .catch((error: any) => {
        console.error("Google login error:", error);
        if (error.code === "auth/unauthorized-domain") {
          setErrorMsg("auth-unauthorized-domain");
        } else if (error.code !== "auth/popup-closed-by-user") {
          setErrorMsg(error.message || "Failed to initialize Google authentication stream.");
        }
      });
  };

  const handleLocalFallbackSignIn = () => {
    setErrorMsg("");
    setSuccessMsg("Success! Initializing Sandbox credentials...");
    
    setTimeout(() => {
      const savedStr = localStorage.getItem("token_optimizer_registered_users") || "[]";
      let users = [];
      try {
        users = JSON.parse(savedStr);
      } catch (_) {}
      
      const emailToUse = email.toLowerCase() || "demo@tokenoptimizer.com";
      let matchedUser = users.find((u: any) => u.email.toLowerCase() === emailToUse);
      
      if (!matchedUser) {
        matchedUser = {
          email: emailToUse,
          fullName: fullName || "Express Optimizer",
          organization: organization || "Local Developer Lab",
          createdAt: new Date().toISOString()
        };
        users.push(matchedUser);
        localStorage.setItem("token_optimizer_registered_users", JSON.stringify(users));
      }

      const sessionUser: UserProfile = {
        email: matchedUser.email,
        fullName: matchedUser.fullName,
        createdAt: matchedUser.createdAt,
        organization: matchedUser.organization || "Local Member"
      };

      localStorage.setItem("token_optimizer_session_user", JSON.stringify(sessionUser));
      onLoginSuccess(sessionUser);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden" id="auth-view-portal">
      {onBackToLanding && (
        <button
          onClick={onBackToLanding}
          type="button"
          className="absolute top-6 left-6 z-25 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-sans tracking-wide text-slate-400 hover:text-white bg-[#1E293B]/80 border border-slate-700 hover:border-brand/50 backdrop-blur transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-brand" />
          <span>Back to Home</span>
        </button>
      )}
      {/* Background Neon Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[35rem] h-[35rem] bg-brand/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top logo block */}
      <div className="flex flex-col items-center mb-8 gap-1 text-center select-none z-10">
        <div className="flex items-center gap-1.5 focus:outline-none">
          <span className="font-sans font-black tracking-wider text-2xl text-white uppercase sm:text-3xl">
            Token<span className="text-brand">Optimizer</span>
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand/10 border border-brand/20 text-brand font-bold uppercase tracking-widest">
            v1.6
          </span>
        </div>
        <p className="text-xs font-bold tracking-widest text-slate-400 uppercase mt-1">
          REDUCE THE COST • TRANSFORM PROMPT EFFICIENCY
        </p>
      </div>

      {/* Auth Card Container */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-[#1E293B] border border-[#334155] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl relative z-10"
      >
        {verificationEmail ? (
          <div className="space-y-6 text-center py-4" id="email-verification-view">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-brand/10 border-2 border-brand/20 flex items-center justify-center text-brand animate-pulse">
                <Mail className="w-8 h-8" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">Verification Required</h3>
              <p className="text-xs text-slate-300 font-sans leading-relaxed px-1">
                We have sent you a verification email to <span className="text-brand font-mono font-bold">{verificationEmail}</span>. Please verify it and log in.
              </p>
              <p className="text-[11px] text-amber-550 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl text-center font-mono leading-normal mt-2.5">
                ⚠️ <span className="text-slate-200">Can't find it?</span> Make sure to check your <strong>Spam/Junk mail</strong> folder, as automated setup codes can sometimes land there!
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setVerificationEmail("");
                setIsRegister(false);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className="w-full mt-4 bg-brand text-slate-950 font-black py-3 px-4 rounded-xl text-xs tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : isPhoneAuth ? (
          <div className="space-y-4" id="phone-authentication-view">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-brand" />
                <span>Secure Phone Auth</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsPhoneAuth(false);
                  setConfirmationResult(null);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="text-xs font-mono text-[#E89951] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back to Email</span>
              </button>
            </div>

            {errorMsg && errorMsg !== "auth-operation-not-allowed-phone" && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                <span className="font-mono">{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl text-xs flex items-start gap-2.5"
              >
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="font-mono">{successMsg}</span>
              </motion.div>
            )}

            {!confirmationResult ? (
              errorMsg === "auth-operation-not-allowed-phone" ? (
                <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-3 text-slate-200 text-xs">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <span className="font-sans font-bold text-amber-400 uppercase tracking-wide block text-[11px]">
                        SMS Region or Provider Not Active
                      </span>
                      <p className="font-sans text-[11px] leading-relaxed text-slate-300">
                        Phone authentication or your local phone region is not enabled in your current Firebase project configuration.
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 space-y-1.5 text-[10px] font-mono leading-normal">
                    <p className="text-amber-500 font-bold uppercase tracking-wider text-[9px]">How to Enable SMS Auth:</p>
                    <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-0.5">
                      <li>Open the <strong className="text-white">Firebase Console</strong> settings dashboard.</li>
                      <li>Ensure the <strong className="text-white">"Phone"</strong> auth provider is active.</li>
                      <li>Add your country's dialing code to the allowed regional SMS destinations.</li>
                    </ol>
                  </div>

                  <a
                    href="https://console.firebase.google.com/project/token-optimizer-fc7cf/authentication/providers"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E89951]/25 hover:bg-[#E89951]/40 border border-[#E89951]/30 text-amber-300 font-sans font-black uppercase text-[10px] rounded-lg tracking-wider transition hover:scale-[1.01] active:scale-95 cursor-pointer w-full justify-center"
                  >
                    <span>Enable SMS Phone Auth in Firebase</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>

                  <div className="flex flex-col gap-2 pt-2.5 border-t border-slate-800/80">
                    <p className="text-[10px] text-slate-400 font-mono text-center">
                      Or bypass using simulated SMS sandbox verification:
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const mockResult = {
                          confirm: async (code: string) => {
                            if (code === "123456") {
                              return {
                                user: {
                                  phoneNumber: phoneNumber || "+15555555555",
                                  email: `${(phoneNumber || "+15555555555").replace("+", "")}@phone-auth.system`,
                                  displayName: `Sandbox Operator (${phoneNumber || "+15555555555"})`,
                                  metadata: {
                                    creationTime: new Date().toISOString()
                                  }
                                }
                              };
                            } else {
                              throw new Error("Invalid security code. Please use simulated bypass validation code: 123456");
                            }
                          }
                        };
                        setConfirmationResult(mockResult);
                        setErrorMsg("");
                        setSuccessMsg("⚡ Sandbox Mode: SMS verification code simulated successfully. Enter code: '123456' below to authorize.");
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-black uppercase text-[10px] rounded-lg tracking-wider transition hover:scale-[1.01] active:scale-95 cursor-pointer w-full shadow-lg shadow-indigo-600/10"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-brand" />
                      <span>Bypass with simulated SMS code</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSendCode} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                    Mobile Phone Number
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="+15555555555 (with country code)"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition"
                    />
                  </div>
                  <p className="text-[10px] text-[#64748B] font-mono leading-relaxed px-1">
                    Please use secure E.164 format including your country or area code (e.g., USA/Canada: +1...).
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSendingCode}
                  className="w-full mt-4 bg-brand text-slate-950 font-black py-3 px-4 rounded-xl text-xs tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSendingCode ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending Verification...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Authentication SMS</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
                <div className="bg-slate-900/40 border border-slate-800 p-3 rounded-xl space-y-1">
                  <p className="text-[10px] uppercase tracking-wide font-mono font-bold text-slate-400">Sent to Number:</p>
                  <p className="text-xs font-mono text-brand font-bold">{phoneNumber}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationResult(null);
                      setVerificationCode("");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-[9px] font-mono font-bold text-amber-500 hover:underline flex items-center gap-1 cursor-pointer pt-1"
                  >
                    <span>Change phone number</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                    SMS Verification Code
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      pattern="\d{6}"
                      placeholder="6-digit verification code"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 tracking-[0.2em] font-black focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition text-center"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isVerifyingCode}
                  className="w-full mt-4 bg-brand text-slate-950 font-black py-3 px-4 rounded-xl text-xs tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isVerifyingCode ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                      <span>Verifying Security Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify and Login</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="flex items-center justify-center pt-2 border-t border-slate-800/80 text-[11px] font-mono">
              <span className="text-[#64748B]">Prefer offline utility?</span>
              <button
                type="button"
                onClick={onBypass}
                className="text-brand font-black hover:underline cursor-pointer ml-1.5 flex items-center gap-1"
              >
                <span>Continue as Guest</span>
                <ArrowRight className="w-3" />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Toggle Headings */}
            <div className="flex border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className={`flex-1 pb-2 text-center text-sm font-black transition cursor-pointer relative ${
                  !isRegister ? "text-white font-extrabold" : "text-slate-400 hover:text-white"
                }`}
              >
                <span>Sign In Account</span>
                {!isRegister && (
                  <motion.div 
                    layoutId="active-auth-tab" 
                    className="absolute bottom-[-13px] left-0 right-0 h-[3px] bg-brand rounded-full" 
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className={`flex-1 pb-2 text-center text-sm font-black transition cursor-pointer relative ${
                  isRegister ? "text-white font-extrabold" : "text-slate-400 hover:text-white"
                }`}
              >
                <span>Register Security</span>
                {isRegister && (
                  <motion.div 
                    layoutId="active-auth-tab" 
                    className="absolute bottom-[-13px] left-0 right-0 h-[3px] bg-brand rounded-full" 
                  />
                )}
              </button>
            </div>

            {/* Informative alerts */}
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full text-xs"
              >
                {errorMsg === "auth-operation-not-allowed-login" || errorMsg === "auth-operation-not-allowed-signup" ? (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-3 text-slate-200">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="space-y-1">
                        <span className="font-sans font-bold text-amber-400 uppercase tracking-wide block">
                          Email Provider Not Activated
                        </span>
                        <p className="font-sans text-[11px] leading-relaxed text-slate-300">
                          Your Firebase project was initialized with Google Login active by default. To unlock traditional <strong>Email/Password operations</strong>, they must be manually turned on.
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 space-y-1.5 text-[10px] font-mono leading-normal">
                      <p className="text-amber-500 font-bold uppercase tracking-wider text-[9px]">Enabling Email/Password Auth:</p>
                      <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-0.5">
                        <li>Open the Firebase Console Settings link below.</li>
                        <li>Click the <strong className="text-white">"Add new provider"</strong> button.</li>
                        <li>Select <strong className="text-white">"Email/Password"</strong>.</li>
                        <li>Toggle the first switch to <strong className="text-brand">"Enable"</strong> and hit Save.</li>
                      </ol>
                    </div>

                    <a
                      href="https://console.firebase.google.com/project/token-optimizer-fc7cf/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand hover:bg-brand-hover text-slate-950 font-sans font-black uppercase text-[10px] rounded-lg tracking-wider transition hover:scale-[1.01] active:scale-95 cursor-pointer w-full justify-center"
                    >
                      <span>Enable Provider in Firebase</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>

                    <div className="flex flex-col gap-2 pt-2.5 border-t border-slate-800/80">
                      <p className="text-[10px] text-slate-400 font-mono text-center">
                        Or bypass and run offline immediately:
                      </p>
                      <button
                        type="button"
                        onClick={handleLocalFallbackSignIn}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-black uppercase text-[10px] rounded-lg tracking-wider transition hover:scale-[1.01] active:scale-95 cursor-pointer w-full justify-center"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-brand" />
                        <span>Run in Local Auth Sandbox Mode</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : errorMsg === "auth-unauthorized-domain" ? (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-3 text-slate-200">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="space-y-1">
                        <span className="font-sans font-bold text-amber-400 uppercase tracking-wide block">
                          Domain Not Authorized
                        </span>
                        <p className="font-sans text-[11px] leading-relaxed text-slate-300">
                          Google Sign-In is blocked because this preview domain is not listed in your Firebase project's <strong>Authorized Domains</strong>.
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 space-y-1.5 text-[10px] font-mono leading-normal">
                      <p className="text-amber-500 font-bold uppercase tracking-wider text-[9px]">How to Add Authorized Domain:</p>
                      <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-0.5">
                        <li>Open the Firebase Console Settings link below.</li>
                        <li>Under <strong className="text-white">"Authorized domains"</strong>, click <strong className="text-white">"Add domain"</strong>.</li>
                        <li>Paste this exact domain: <code className="text-brand select-all bg-brand/10 px-1 py-0.5 rounded font-bold">{window.location.hostname}</code></li>
                        <li>Click Save.</li>
                      </ol>
                    </div>

                    <a
                      href="https://console.firebase.google.com/project/token-optimizer-fc7cf/authentication/settings"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand hover:bg-brand-hover text-slate-950 font-sans font-black uppercase text-[10px] rounded-lg tracking-wider transition hover:scale-[1.01] active:scale-95 cursor-pointer w-full justify-center"
                    >
                      <span>Authorize Domain in Firebase</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    
                    <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="text-[10px] text-slate-400 hover:text-white font-mono text-center underline cursor-pointer"
                      >
                        Dismiss notification
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                    <span className="font-mono">{errorMsg}</span>
                  </div>
                )}
              </motion.div>
            )}

            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl text-xs flex items-start gap-2.5"
              >
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="font-mono">{successMsg}</span>
              </motion.div>
            )}

            {/* Input Form Wrapper */}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              
              {isRegister && (
                <div className="space-y-1.5 animate-fade-in">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                    User Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Charles Babbage"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                  Operator Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="operator@system.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                    Access Security Password
                  </label>
                  {!isRegister && (
                    <button 
                      type="button" 
                      onClick={() => alert("Please use our Quick Fill Demo account! Presets are stored inside your browser sandboxed local database.")} 
                      className="text-[10px] font-mono text-[#E89951] hover:underline"
                    >
                      Forgot Key?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-10 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Reactive Password strength bar */}
                {isRegister && password && (
                  <div className="space-y-1.5 pt-1.5 animate-fade-in">
                    <div className="flex items-center justify-between text-[9px] font-mono">
                      <span className="text-[#64748B]">Complexity Evaluation:</span>
                      <span className="font-bold text-white">{strength.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${strength.color}`} 
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {isRegister && (
                <div className="space-y-1.5 animate-fade-in">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono block">
                    Organization / Affiliate <span className="text-[#64748B] text-[8px]">(Optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. OpenAI, DeepMind, Independent"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/20 transition"
                    />
                  </div>
                </div>
              )}

              {isRegister ? (
                <label className="flex items-start gap-2.5 text-[11px] font-mono text-[#94A3B8] pt-1.5 cursor-pointer leading-tight select-none">
                  <input
                    type="checkbox"
                    required
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 min-w-[13px] accent-brand cursor-pointer rounded"
                  />
                  <span>I consent to secure client-side storage sandboxes storing credentials locally in current session container.</span>
                </label>
              ) : (
                <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8] pt-1 select-none">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="accent-brand cursor-pointer rounded" />
                    <span>Remember session</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-4 bg-brand text-slate-950 font-black py-3 px-4 rounded-xl text-xs tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isRegister ? "Deploy Account Security" : "Initialize Auth Stream"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </form>

            {/* Google Authentication Authorized Stream */}
            <div className="space-y-4">
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-700/60"></div>
                <span className="flex-shrink mx-3 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                  or alternate verification
                </span>
                <div className="flex-grow border-t border-slate-700/60"></div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full bg-[#0F172A] hover:bg-slate-800/60 text-white border border-slate-700 hover:border-brand/40 font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <Chrome className="w-4 h-4 text-brand" />
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPhoneAuth(true);
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className="w-full bg-[#0F172A] hover:bg-slate-800/60 text-white border border-slate-700 hover:border-brand/40 font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-brand" />
                  <span>Phone Auth</span>
                </button>
              </div>
            </div>

            {/* Quick Fill Box for Demo */}
            {!isRegister && (
              <div className="p-3 bg-[#0F172A]/80 border border-slate-800 rounded-xl text-center space-y-2 animate-pulse hover:animate-none hover:border-brand/30 transition">
                <div className="text-[10px] font-bold text-amber-500 uppercase font-mono tracking-wider flex items-center justify-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Testing Onboarding Shortcut
                </div>
                <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                  Skip typing! Use the pre-seeded account instantly:
                </p>
                <button 
                  type="button"
                  onClick={handleQuickFill}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-[10px] font-black text-brand uppercase rounded-lg transition tracking-wide active:scale-95"
                >
                  ⚡ Fill Demo Account
                </button>
              </div>
            )}

            {/* Continue as Guest option */}
            <div className="flex items-center justify-center pt-2 border-t border-slate-800/80 text-[11px] font-mono">
              <span className="text-[#64748B]">Prefer offline utility?</span>
              <button
                type="button"
                onClick={onBypass}
                className="text-brand font-black hover:underline cursor-pointer ml-1.5 flex items-center gap-1"
              >
                <span>Continue as Guest</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </>
        )}
      </motion.div>

      {/* Feature explanations bottom */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl text-center sm:text-left z-10 p-4">
        <div className="space-y-1">
          <span className="text-[#A5CF83] font-bold text-xs font-mono uppercase block">✓ Saved Records History</span>
          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
            Unlocks full library indexing to save, catalog, tags, and reuse optimized prompt constructs.
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-[#E89951] font-bold text-xs font-mono uppercase block">✓ aggregate statistics</span>
          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
            Monitor real-time prompt quality improvements, total token contractions, and financial cost reductions.
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-cyan-400 font-bold text-xs font-mono uppercase block">✓ Expert Playbook</span>
          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
            Access contextual blueprints tailored for high-quality engineering outputs in any model runtime.
          </p>
        </div>
      </div>

      {/* Invisible Recaptcha container for phone auth */}
      <div id="recaptcha-container" className="invisible"></div>
    </div>
  );
}
