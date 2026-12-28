import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile as updateFirebaseProfile, 
  signInWithPopup,
  sendEmailVerification,
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { apiClient, guestKey, userApi } from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  gender?: string;
  dob?: string;
  profileImage?: string;
  address?: string;
  city?: string;
  country?: string;
  preferredLanguage?: string;
  travelInterests?: string[];
  username?: string;
  usernameChangeCount?: number;
  role?: 'user' | 'admin';
  notificationPreferences?: {
    emailNotifications: boolean;
    festivalAlerts: boolean;
    smsNotifications: boolean;
    region?: string;
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  loading: boolean; // Alias for isLoading
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginAsGuest: () => void;
  setAuth: (token: string, user: User) => void; // Direct auth setter
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  updateUser: (userData: Partial<User>) => void;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper to map Firebase user to our User interface
  const mapFirebaseUser = (fbUser: FirebaseUser, role: 'user' | 'admin' = 'user'): User => {
    return {
      id: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Traveler',
      email: fbUser.email || '',
      profileImage: fbUser.photoURL || '',
      phone: fbUser.phoneNumber || '',
      role,
      notificationPreferences: {
        emailNotifications: true,
        festivalAlerts: true,
        smsNotifications: true,
      },
    };
  };

  useEffect(() => {
    let generation = 0;
    const unsubscribe = onAuthStateChanged(auth, async fb => {
      const current = ++generation;
      try {
        if (fb?.emailVerified) {
          const result = await fb.getIdTokenResult();
          if (current !== generation || auth.currentUser !== fb) return;
          const data = mapFirebaseUser(fb, result.claims.admin === true ? 'admin' : 'user');
          setToken(result.token);setUser(data);
          localStorage.setItem('token',result.token);
          localStorage.setItem('user',JSON.stringify(data));
        } else {
          const guest = localStorage.getItem('token');
          if (!fb && guest?.startsWith('guest_')) {
            setToken(guest);
            setUser({...JSON.parse(localStorage.getItem('user')||'{}'),role:'user'});
          } else {setToken(null);setUser(null)}
        }
      } finally {if(current===generation)setIsLoading(false)}
    });
    return () => {generation++;unsubscribe()};
  }, []);

  useEffect(()=>{
    let active=true
    if(user?.id) userApi.getProfile().then(res=>{
      if(!active || !res.success || !res.data) return
      setUser(current=>current?.id===user.id?{...current,...res.data,id:current.id,role:current.role}:current)
    })
    return ()=>{active=false}
  },[user?.id])

  useEffect(()=>{
    const lang=user?.preferredLanguage
    if(lang==='en'||lang==='hi'){
      localStorage.setItem('language',lang)
      void import('../i18n').then(({default:i18n})=>i18n.changeLanguage(lang))
    }
  },[user?.preferredLanguage])

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      // 1. Primary: Try Firebase Email/Password Sign-In
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Enforce email verification for manual logins (except admin)
      if (!userCredential.user.emailVerified) {
        // Resend verification link to user's Gmail
        await sendEmailVerification(userCredential.user).catch(() => {});
        await signOut(auth);
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw new Error('EMAIL_NOT_VERIFIED');
      }

      const idToken = await userCredential.user.getIdToken();
      const mappedUser = mapFirebaseUser(userCredential.user, (await userCredential.user.getIdTokenResult()).claims.admin === true ? 'admin' : 'user');
      
      setToken(idToken);
      setUser(mappedUser);
      localStorage.setItem('token', idToken);
      localStorage.setItem('user', JSON.stringify(mappedUser));
    } catch (firebaseError: any) {
      if (firebaseError.message === 'EMAIL_NOT_VERIFIED') {
        throw new Error('EMAIL_NOT_VERIFIED');
      }
      console.warn('Firebase login attempt:', firebaseError.code || firebaseError.message);

      // Convert Firebase error codes to readable messages
      if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/user-not-found' || firebaseError.code === 'auth/wrong-password') {
        throw new Error('Invalid email or password. Please check your credentials.');
      } else if (firebaseError.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Please try again later.');
      } else {
        throw new Error(firebaseError.message || 'Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const googleUser = mapFirebaseUser(result.user, (await result.user.getIdTokenResult()).claims.admin === true ? 'admin' : 'user');

      setToken(idToken);
      setUser(googleUser);
      localStorage.setItem('token', idToken);
      localStorage.setItem('user', JSON.stringify(googleUser));
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign in was cancelled.');
      }
      throw new Error(error.message || 'Google sign-in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Direct auth setter for custom external auth handlers
  const setAuth = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const loginAsGuest = () => {
    if(auth.currentUser?.emailVerified)return
    const guestUser: User = {
      id: 'guest_' + Date.now(),
      name: 'Darshana Traveler (Guest)',
      email: '',
      role: 'user',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      notificationPreferences: {
        emailNotifications: true,
        festivalAlerts: true,
        smsNotifications: false
      }
    };
    const guestToken = guestKey();
    setToken(guestToken);
    setUser(guestUser);
    localStorage.setItem('token', guestToken);
    localStorage.setItem('user', JSON.stringify(guestUser));
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    setIsLoading(true);
    try {
      // 1. Primary: Create Firebase Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name
      if (name) {
        await updateFirebaseProfile(userCredential.user, { displayName: name });
      }

      // 2. Send official Google Firebase Email Verification link to user's Gmail
      await sendEmailVerification(userCredential.user);

      // Sign out immediately so user must verify in their Gmail inbox first
      await signOut(auth);
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');

    } catch (firebaseError: any) {
      console.error('Registration error:', firebaseError);
      if (firebaseError.code === 'auth/email-already-in-use') {
        throw new Error('An account with this email already exists. Please login.');
      } else if (firebaseError.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters.');
      } else if (firebaseError.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      } else {
        throw new Error(firebaseError.message || 'Registration failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...userData };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    }
  };

  const deleteAccount = async () => {
    if (auth.currentUser && Date.now() - Date.parse(auth.currentUser.metadata.lastSignInTime||'') > 240000)
      throw new Error('Sign in again before deleting your account.');
    const deleted=await apiClient.delete('/user/account');
    if(!deleted.success)throw Error(deleted.error);
    if (auth.currentUser) await auth.currentUser.delete();
    await logout();
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error('Firebase signOut error:', e);
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    localStorage.removeItem('darshana_guest_session');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loading: isLoading,
        token,
        login,
        loginWithGoogle,
        loginAsGuest,
        setAuth,
        register,
        logout,
        updateUser,
        deleteAccount,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

