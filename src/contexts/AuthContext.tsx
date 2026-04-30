import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../lib/firebase";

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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo, null, 2));
  throw new Error(JSON.stringify(errInfo));
}

export interface PrivacySettings {
  isPublic: boolean;
  showEmail: boolean;
  aiSuggestions: boolean;
  analyticsEnabled: boolean;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  role: "student" | "teacher" | "admin";
  fullName?: string;
  avatar?: string;
  bio?: string;
  class?: string;
  board?: string;
  learningGoal?: string;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
  isGuest?: boolean;
  privacy: PrivacySettings;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: Partial<UserProfile> & { password?: string }) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_PRIVACY: PrivacySettings = {
  isPublic: true,
  showEmail: false,
  aiSuggestions: true,
  analyticsEnabled: true
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('edusustain_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, _pass: string) => {
    const profile: UserProfile = {
      uid: btoa(email),
      email,
      role: "student",
      fullName: email.split('@')[0],
      xp: 450,
      level: 1,
      streak: 3,
      badges: ['Scholar'],
      privacy: DEFAULT_PRIVACY
    };
    setUser(profile);
    localStorage.setItem('edusustain_user', JSON.stringify(profile));
  };

  const signup = async (userData: Partial<UserProfile>) => {
    const profile: UserProfile = {
      uid: btoa(userData.email || Date.now().toString()),
      email: userData.email || null,
      role: userData.role || "student",
      fullName: userData.fullName || "",
      class: userData.class,
      board: userData.board,
      xp: 0,
      level: 1,
      streak: 0,
      badges: [],
      privacy: DEFAULT_PRIVACY
    };
    setUser(profile);
    localStorage.setItem('edusustain_user', JSON.stringify(profile));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser(prev => {
      if (!prev) return null;
      const newUser = { ...prev, ...updates };
      localStorage.setItem('edusustain_user', JSON.stringify(newUser));
      return newUser;
    });
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const profile: UserProfile = {
        uid: fbUser.uid,
        email: fbUser.email,
        role: "student",
        fullName: fbUser.displayName || "",
        avatar: fbUser.photoURL || undefined,
        xp: 0,
        level: 1,
        streak: 0,
        badges: [],
        privacy: DEFAULT_PRIVACY
      };
      setUser(profile);
      localStorage.setItem('edusustain_user', JSON.stringify(profile));
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Firebase logout skip: ", e);
    }
    setUser(null);
    localStorage.removeItem('edusustain_user');
  };

  const continueAsGuest = () => {
    const guestUser: UserProfile = {
      uid: "guest-" + Math.random().toString(36).substr(2, 9),
      email: "guest@edusustain.com",
      role: "student",
      fullName: "Guest Learner",
      isGuest: true,
      xp: 0,
      level: 1,
      streak: 0,
      badges: [],
      privacy: DEFAULT_PRIVACY
    };
    setUser(guestUser);
    localStorage.setItem('edusustain_user', JSON.stringify(guestUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, updateProfile, loginWithGoogle, logout, continueAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
