import React, { useState, useEffect, useMemo } from 'react';
import { MONTHS, WEEKDAY_MAP, DEFAULT_CATEGORIES, INITIAL_GOALS, generateInitialTransactions, DEFAULT_MODULE_SETTINGS } from './mockData';
import { Category, Transaction, FinancialGoal, AssigneeType, TransactionType, AppUser, ManualUserAccount, ModuleSettings, RecurringUpdateScope } from './types';
import { getRelatedRecurringTransactions, getFutureRelatedRecurringTransactions } from './utils';
import Dashboard from './components/Dashboard';
import AccountPlanner from './components/AccountPlanner';
import BudgetsAndGoals from './components/BudgetsAndGoals';
import Simulator from './components/Simulator';
import FinancialCalendar from './components/FinancialCalendar';
import Settings from './components/Settings';
import ThemeProposals from './components/ThemeProposals';
import ShoppingList from './components/ShoppingList';
import LandingPage from './components/LandingPage';
import Paywall from './components/Paywall';
import AdminModuleManagerModal from './components/AdminModuleManagerModal';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, subscribeToAuth, loginWithGoogleReal, logoutUserReal, isFirebaseActive, loginWithEmailAndPasswordReal, signUpWithEmailAndPasswordReal } from './firebase';
import { 
  testFirestoreConnection,
  syncCategories,
  addOrUpdateCategory,
  deleteCategoryFromDb,
  syncTransactions,
  addOrUpdateTransaction,
  deleteTransactionFromDb,
  deleteTransactionsBatch,
  syncGoals,
  addOrUpdateGoal,
  deleteGoalFromDb,
  syncManualUsers,
  addOrUpdateManualUser,
  deleteManualUserFromDb,
  findExistingWorkspaceUID,
  syncModuleSettings,
  saveModuleSettings
} from './firebaseService';
import { Compass, Sparkles, CalendarDays, Landmark, Heart, Shield, RefreshCw, LogIn, LayoutDashboard, Receipt, Calendar, Target, TrendingUp, Settings as SettingsIcon, Menu, X, ShoppingCart, Wrench, ChevronDown, ChevronUp, Mail, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function App() {
  // Navigation State
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('planner');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const monthNames = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];
    return monthNames[new Date().getMonth()];
  });
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState<boolean>(true);

  // Core Persistent State
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('ff_transactions');
    if (local) {
      try {
        const parsed = JSON.parse(local) as Transaction[];
        // Filter out existing default sample transactions which follow the pattern "tx-[number]-[MonthName]"
        return parsed.filter(t => !/^tx-\d+-[A-Za-z\u00C0-\u00FF]+$/i.test(t.id));
      } catch (e) {
        console.error('Error loading transactions from localStorage, resetting...', e);
      }
    }
    return [];
  });

  const availableYears = useMemo<number[]>(() => {
    const years: number[] = transactions.map(t => typeof t.year === 'number' ? t.year : 2026);
    years.push(2026); // Ensure 2026 is always available
    years.push(selectedYear); // Ensure selectedYear is always option
    return Array.from(new Set(years)).sort((a: number, b: number) => a - b);
  }, [transactions, selectedYear]);

  const [categories, setCategories] = useState<Category[]>(() => {
    const local = localStorage.getItem('ff_categories');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error('Error loading categories from localStorage, resetting...', e);
      }
    }
    return DEFAULT_CATEGORIES;
  });

  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    const local = localStorage.getItem('ff_goals');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error('Error loading goals from localStorage, resetting...', e);
      }
    }
    return INITIAL_GOALS;
  });

  // Module Settings & Feature Flags State
  const [moduleSettings, setModuleSettings] = useState<ModuleSettings>(() => {
    try {
      const local = localStorage.getItem('module_settings_global');
      if (local) {
        return { ...DEFAULT_MODULE_SETTINGS, ...JSON.parse(local) };
      }
    } catch (e) {}
    return DEFAULT_MODULE_SETTINGS;
  });

  const handleUpdateModuleSettings = (newSettings: ModuleSettings) => {
    setModuleSettings(newSettings);
    const syncUid = authUser ? getFirebaseSyncUid() : 'guest';
    saveModuleSettings(syncUid, newSettings);
  };

  // Dynamic customization assignees state
  const [assignees, setAssignees] = useState<string[]>(() => {
    const local = localStorage.getItem('ff_assignees');
    if (local) {
      try {
        const parsed = JSON.parse(local) as string[];
        const filtered = parsed.filter(item => item !== 'Conjunto' && item !== 'Marido' && item !== 'Esposa');
        if (!filtered.includes('Renato')) {
          filtered.push('Renato');
        }
        if (!filtered.includes('Talita')) {
          filtered.push('Talita');
        }
        return filtered;
      } catch (e) {
        console.error('Error loading custom assignees from local storage, using default ones...', e);
      }
    }
    return ['Renato', 'Talita'];
  });

  // Active Google Auth Session user
  const [authUser, setAuthUser] = useState<AppUser | null>(null);

  // User Billing & Access Subscription State
  const [userBilling, setUserBilling] = useState<{
    status: 'trial' | 'active' | 'suspended' | 'canceled';
    trialEndsAt?: string | null;
    subscriptionExpiresAt?: string | null;
    gatewayCustomerId?: string;
    lastPaymentDate?: string | null;
  } | null>(null);

  // Live Sync and automatic 7-day trial bootstrap for Billing Doc
  useEffect(() => {
    if (!authUser) {
      setUserBilling(null);
      return;
    }

    if (isFirebaseActive()) {
      const userDocRef = doc(db, 'users', authUser.uid);
      const unsubscribe = onSnapshot(userDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserBilling({
            status: data.status || 'trial',
            trialEndsAt: data.trialEndsAt || null,
            subscriptionExpiresAt: data.subscriptionExpiresAt || null,
            gatewayCustomerId: data.gatewayCustomerId || '',
            lastPaymentDate: data.lastPaymentDate || null
          });
        } else {
          // New user registration - Automatically provision 7-day trial period
          const trialEndDate = new Date();
          trialEndDate.setDate(trialEndDate.getDate() + 7);
          const initialBilling = {
            status: 'trial' as const,
            trialEndsAt: trialEndDate.toISOString(),
            subscriptionExpiresAt: null,
            gatewayCustomerId: '',
            lastPaymentDate: null
          };
          setDoc(userDocRef, initialBilling).catch(err => {
            console.error("[Billing] Failed to auto-initialize trial document:", err);
          });
          setUserBilling(initialBilling);
        }
      }, (error) => {
        console.error("[Billing] Error listening to user subscription document:", error);
      });
      return () => unsubscribe();
    } else {
      // Local simulated storage fallback mode
      const localKey = `ff_billing_${authUser.uid}`;
      const stored = localStorage.getItem(localKey);
      if (stored) {
        try {
          setUserBilling(JSON.parse(stored));
        } catch (e) {
          // Error parsing
        }
      } else {
        const trialEndDate = new Date();
        trialEndDate.setDate(trialEndDate.getDate() + 7);
        const initialBilling = {
          status: 'trial' as const,
          trialEndsAt: trialEndDate.toISOString(),
          subscriptionExpiresAt: null,
          gatewayCustomerId: '',
          lastPaymentDate: null
        };
        localStorage.setItem(localKey, JSON.stringify(initialBilling));
        setUserBilling(initialBilling);
      }
    }
  }, [authUser]);

  // Force-refresh billing status manually (used by verifying paywall button)
  const handleRefreshBilling = async () => {
    if (!authUser) return;
    try {
      const res = await fetch(`/api/payments/check-status?userId=${authUser.uid}`);
      if (res.ok) {
        const data = await res.json();
        // Set state to force immediate react update
        setUserBilling(prev => {
          const updated = {
            ...prev,
            status: data.status,
            trialEndsAt: data.trialEndsAt || (prev ? prev.trialEndsAt : null),
            subscriptionExpiresAt: data.subscriptionExpiresAt || (prev ? prev.subscriptionExpiresAt : null)
          };
          if (!isFirebaseActive()) {
            localStorage.setItem(`ff_billing_${authUser.uid}`, JSON.stringify(updated));
          }
          return updated;
        });
      }
    } catch (err) {
      console.error("[Billing] Failed to fetch latest status:", err);
    }
  };

  // Email/password login and signup state
  const [showEmailLogin, setShowEmailLogin] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [isSigningUp, setIsSigningUp] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);

  // Authorized emails list
  const [authorizedEmails, setAuthorizedEmails] = useState<string[]>(() => {
    const defaultList = ['renato.silvino10@gmail.com', 'tanantes@gmail.com'];
    try {
      const stored = localStorage.getItem('ff_authorized_emails');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return Array.from(new Set([...defaultList, ...parsed]));
        }
      }
    } catch (e) {
      console.error('Error loading authorized e-mails:', e);
    }
    return defaultList;
  });

  useEffect(() => {
    localStorage.setItem('ff_authorized_emails', JSON.stringify(authorizedEmails));
  }, [authorizedEmails]);

  // Manual registered users state
  const [customUsers, setCustomUsers] = useState<ManualUserAccount[]>(() => {
    try {
      const stored = localStorage.getItem('ff_custom_users');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading custom users:', e);
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('ff_custom_users', JSON.stringify(customUsers));
  }, [customUsers]);

  // Sync manual users if active and authUser is present (to satisfy security rules requiring authentication)
  useEffect(() => {
    if (isFirebaseActive() && authUser) {
      const unsub = syncManualUsers((users) => {
        setCustomUsers(users);
      });
      return () => unsub();
    }
  }, [authUser]);

  const handleAddCustomUser = (user: Omit<ManualUserAccount, 'id'>) => {
    const id = 'user-' + Date.now().toString(36);
    const newUser: ManualUserAccount = { id, ...user };
    setCustomUsers(prev => [...prev, newUser]);
    if (isFirebaseActive()) {
      addOrUpdateManualUser(newUser);
    }
  };

  const handleUpdateCustomUser = (id: string, updated: Partial<ManualUserAccount>) => {
    setCustomUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextUser = { ...u, ...updated };
        if (isFirebaseActive()) {
          addOrUpdateManualUser(nextUser);
        }
        return nextUser;
      }
      return u;
    }));
  };

  const handleDeleteCustomUser = (id: string) => {
    setCustomUsers(prev => prev.filter(u => u.id !== id));
    if (isFirebaseActive()) {
      deleteManualUserFromDb(id);
    }
  };

  const [resolvedOwnerUid, setResolvedOwnerUid] = useState<string | null>(() => {
    return localStorage.getItem('ff_owner_uid');
  });

  const isAuthorized = useMemo(() => {
    if (!authUser) return false;
    const emailLower = authUser.email.trim().toLowerCase();
    return emailLower === 'renato.silvino10@gmail.com' || emailLower === 'tanantes@gmail.com';
  }, [authUser]);

  const canEdit = useMemo(() => {
    if (!authUser) return false;
    const emailLower = authUser.email.trim().toLowerCase();
    return emailLower === 'renato.silvino10@gmail.com' || emailLower === 'tanantes@gmail.com';
  }, [authUser]);

  const isAdmin = useMemo(() => {
    if (!authUser) {
      return !isFirebaseActive();
    }
    const emailLower = authUser.email.trim().toLowerCase();
    return emailLower === 'renato.silvino10@gmail.com' || emailLower === 'tanantes@gmail.com';
  }, [authUser]);

  // Auto-switch to available tab if current activeTab is hidden by moduleSettings
  useEffect(() => {
    if ((activeTab === 'planner' || activeTab === 'calendar') && !moduleSettings.menuPlanner) {
      if (moduleSettings.menuDashboard) setActiveTab('dashboard');
      else if (moduleSettings.menuBudgets) setActiveTab('budgets');
      else if (moduleSettings.menuShopping) setActiveTab('shopping');
      else if (moduleSettings.menuSimulator) setActiveTab('simulator');
      else setActiveTab('settings');
    } else if (activeTab === 'dashboard' && !moduleSettings.menuDashboard) {
      if (moduleSettings.menuPlanner) setActiveTab('planner');
      else if (moduleSettings.menuBudgets) setActiveTab('budgets');
      else if (moduleSettings.menuShopping) setActiveTab('shopping');
      else if (moduleSettings.menuSimulator) setActiveTab('simulator');
      else setActiveTab('settings');
    } else if (activeTab === 'budgets' && !moduleSettings.menuBudgets) {
      if (moduleSettings.menuPlanner) setActiveTab('planner');
      else if (moduleSettings.menuDashboard) setActiveTab('dashboard');
      else if (moduleSettings.menuShopping) setActiveTab('shopping');
      else if (moduleSettings.menuSimulator) setActiveTab('simulator');
      else setActiveTab('settings');
    } else if (activeTab === 'shopping' && !moduleSettings.menuShopping) {
      if (moduleSettings.menuPlanner) setActiveTab('planner');
      else if (moduleSettings.menuDashboard) setActiveTab('dashboard');
      else if (moduleSettings.menuBudgets) setActiveTab('budgets');
      else if (moduleSettings.menuSimulator) setActiveTab('simulator');
      else setActiveTab('settings');
    } else if (activeTab === 'simulator' && !moduleSettings.menuSimulator) {
      if (moduleSettings.menuPlanner) setActiveTab('planner');
      else if (moduleSettings.menuDashboard) setActiveTab('dashboard');
      else if (moduleSettings.menuBudgets) setActiveTab('budgets');
      else if (moduleSettings.menuShopping) setActiveTab('shopping');
      else setActiveTab('settings');
    }
  }, [activeTab, moduleSettings]);

  // Billing Access Validation logic (Trial validation & 5-day active grace period)
  const isSubscriptionValid = useMemo(() => {
    if (!authUser) return false;
    
    // Always grant full access to primary administrators/owners
    const emailLower = authUser.email.trim().toLowerCase();
    if (emailLower === 'renato.silvino10@gmail.com' || emailLower === 'tanantes@gmail.com') {
      return true;
    }

    if (!userBilling) {
      return true; // Keep accessible while loading billing settings to avoid jarring flashes
    }

    const now = new Date();

    // 1. ACTIVE PLAN: Validate with 5-day grace period (carência ativa de 5 dias)
    if (userBilling.status === 'active') {
      if (userBilling.subscriptionExpiresAt) {
        const expiryDate = new Date(userBilling.subscriptionExpiresAt);
        const gracePeriodDate = new Date(expiryDate);
        gracePeriodDate.setDate(gracePeriodDate.getDate() + 5); // 5 days grace period
        return now <= gracePeriodDate;
      }
      return false;
    }

    // 2. TRIAL PLAN: Validate trial end date
    if (userBilling.status === 'trial') {
      if (userBilling.trialEndsAt) {
        const trialDate = new Date(userBilling.trialEndsAt);
        return now <= trialDate;
      }
      return false;
    }

    // 3. SUSPENDED or CANCELED
    return false;
  }, [authUser, userBilling]);

  // Grace Period alert tracker
  const isWithinGracePeriod = useMemo(() => {
    if (!userBilling || userBilling.status !== 'active' || !userBilling.subscriptionExpiresAt) {
      return false;
    }
    const now = new Date();
    const expiryDate = new Date(userBilling.subscriptionExpiresAt);
    const gracePeriodDate = new Date(expiryDate);
    gracePeriodDate.setDate(gracePeriodDate.getDate() + 5);
    return now > expiryDate && now <= gracePeriodDate;
  }, [userBilling]);

  const wrapSec = <T extends (...args: any[]) => any>(fn: T): T => {
    return ((...args: any[]) => {
      if (!canEdit) {
        alert("Acesso Negado: Seu nível de acesso não permite alterações (Leitor ou Desconectado).");
        return;
      }
      return fn(...args);
    }) as any;
  };

  // Whenever the active Google main user logs in, save their UID as the owner workspace UID
  useEffect(() => {
    if (authUser && !authUser.uid.startsWith('manual-')) {
      const emailLower = authUser.email.trim().toLowerCase();
      if (emailLower === 'renato.silvino10@gmail.com') {
        localStorage.setItem('ff_owner_uid', authUser.uid);
        setResolvedOwnerUid(authUser.uid);
      }
    }
  }, [authUser]);

  // Automatically resolve shared workspace owner UID from customUsers list when synced from Firestore
  useEffect(() => {
    if (authUser && isFirebaseActive()) {
      const emailLower = authUser.email.trim().toLowerCase();
      if (emailLower !== 'renato.silvino10@gmail.com') {
        const renatoBackup = customUsers.find(u => u.login.trim().toLowerCase() === 'renato.silvino10@gmail.com');
        if (renatoBackup && renatoBackup.password) {
          const ownerUid = renatoBackup.password;
          console.log("Resolved owner's UID from synchronized users list:", ownerUid);
          localStorage.setItem('ff_owner_uid', ownerUid);
          if (resolvedOwnerUid !== ownerUid) {
            setResolvedOwnerUid(ownerUid);
          }
        }
      }
    }
  }, [authUser, customUsers, resolvedOwnerUid]);

  const getFirebaseSyncUid = (): string => {
    if (isFirebaseActive()) {
      if (resolvedOwnerUid) {
        return resolvedOwnerUid;
      }
      const storedOwnerUid = localStorage.getItem('ff_owner_uid');
      if (storedOwnerUid) {
        return storedOwnerUid;
      }
    }
    return authUser?.uid || 'default-local-uid';
  };

  const handleAddAuthorizedEmail = (email: string) => {
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) return;
    if (!cleaned.includes('@')) {
      alert("Por favor, insira um e-mail válido.");
      return;
    }
    if (authorizedEmails.map(e => e.toLowerCase()).includes(cleaned)) {
      alert("Este e-mail já está autorizado.");
      return;
    }
    setAuthorizedEmails(prev => [...prev, cleaned]);
  };

  const handleRemoveAuthorizedEmail = (email: string) => {
    const cleaned = email.trim().toLowerCase();
    if (cleaned === 'renato.silvino10@gmail.com') {
      alert("O e-mail do proprietário principal não pode ser removido.");
      return;
    }
    setAuthorizedEmails(prev => prev.filter(e => e.toLowerCase() !== cleaned));
  };

  // Real-time system date & time according to localization state
  const [currentDateTime, setCurrentDateTime] = useState<Date>(new Date());
  
  // Dynamic selected theme state tracker
  const [appTheme, setAppTheme] = useState<string>(() => {
    return localStorage.getItem('ff_approved_theme') || 'default';
  });

  useEffect(() => {
    const handleThemeChange = () => {
      setAppTheme(localStorage.getItem('ff_approved_theme') || 'default');
    };
    window.addEventListener('theme-changed', handleThemeChange);
    return () => window.removeEventListener('theme-changed', handleThemeChange);
  }, []);

  const themeClass = useMemo(() => {
    if (appTheme === 'nordic-sand') return 'theme-nordic-sand';
    if (appTheme === 'neo-bento') return 'theme-neo-bento';
    if (appTheme === 'porcelain-linen') return 'theme-porcelain-linen';
    return '';
  }, [appTheme]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = useMemo(() => {
    return currentDateTime.toLocaleDateString(undefined, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }, [currentDateTime]);

  const formattedTime = useMemo(() => {
    return currentDateTime.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  }, [currentDateTime]);

  // Keep state synced to localStorage
  useEffect(() => {
    localStorage.setItem('ff_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ff_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('ff_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('ff_assignees', JSON.stringify(assignees));
  }, [assignees]);

  // Auto-migration: change old assignees ("Conjunto", "Marido", "Esposa") to "Renato"
  useEffect(() => {
    const hasOldAssignees = transactions.some(t => t.assignee === 'Conjunto' || t.assignee === 'Marido' || t.assignee === 'Esposa');
    if (hasOldAssignees) {
      const migrate = async () => {
        const updatedTxs = transactions.map(t => {
          if (t.assignee === 'Conjunto' || t.assignee === 'Marido' || t.assignee === 'Esposa') {
            return { ...t, assignee: 'Renato' as AssigneeType };
          }
          return t;
        });
        setTransactions(updatedTxs);
        
        if (authUser && isFirebaseActive()) {
          const targets = transactions.filter(t => t.assignee === 'Conjunto' || t.assignee === 'Marido' || t.assignee === 'Esposa');
          for (const t of targets) {
            await addOrUpdateTransaction(getFirebaseSyncUid(), { ...t, assignee: 'Renato' });
          }
        }
      };
      migrate();
    }
  }, [transactions, authUser]);

  useEffect(() => {
    if (assignees.includes('Conjunto') || assignees.includes('Marido') || assignees.includes('Esposa')) {
      setAssignees(prev => {
        const filtered = prev.filter(item => item !== 'Conjunto' && item !== 'Marido' && item !== 'Esposa');
        if (!filtered.includes('Renato')) {
          filtered.push('Renato');
        }
        if (!filtered.includes('Talita')) {
          filtered.push('Talita');
        }
        return filtered;
      });
    }
  }, [assignees]);

  // Dynamic self-healing: automatically add Renato, Talita or any other custom assignee found in the active database list
  useEffect(() => {
    let changed = false;
    const next = [...assignees];
    if (!next.includes('Renato')) {
      next.push('Renato');
      changed = true;
    }
    if (!next.includes('Talita')) {
      next.push('Talita');
      changed = true;
    }
    const txAssignees = Array.from(new Set(transactions.map(t => t.assignee).filter(Boolean))) as string[];
    txAssignees.forEach(name => {
      if (
        name && 
        name.toLowerCase() !== 'ambos' && 
        name.toLowerCase() !== 'conjunto' && 
        name.toLowerCase() !== 'todos' &&
        !next.includes(name)
      ) {
        next.push(name);
        changed = true;
      }
    });
    if (changed) {
      setAssignees(next);
    }
  }, [transactions, assignees]);

  // Auth session subscribe
  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      setAuthUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Synchronous dynamic role enrichment to guarantee custom manual users keep their administration permissions
  useEffect(() => {
    if (authUser) {
      const emailLower = authUser.email.trim().toLowerCase();
      if (emailLower === 'renato.silvino10@gmail.com' || emailLower === 'tanantes@gmail.com') {
        if (authUser.role !== 'admin') {
          setAuthUser(prev => prev ? { ...prev, role: 'admin' } : null);
        }
      } else {
        const matched = customUsers.find(u => u.login.trim().toLowerCase() === emailLower);
        if (matched) {
          if (authUser.role !== matched.role) {
            setAuthUser(prev => prev ? { ...prev, role: matched.role } : null);
          }
        }
      }
    }
  }, [authUser, customUsers]);

  // Async owner UID resolution and owner backup writing
  useEffect(() => {
    if (authUser && isFirebaseActive()) {
      const emailLower = authUser.email.trim().toLowerCase();
      if (emailLower === 'renato.silvino10@gmail.com') {
        // Owner sets and updates backup info
        localStorage.setItem('ff_owner_uid', authUser.uid);
        setResolvedOwnerUid(authUser.uid);
        
        // Save database registry backup in manual_users
        const registerOwnerBackup = async () => {
          try {
            await addOrUpdateManualUser({
              id: 'google-renato-silvino',
              name: 'Renato Silvino',
              login: 'renato.silvino10@gmail.com',
              password: authUser.uid,
              role: 'admin'
            });
          } catch (e) {
            console.warn("Could not save owner registry backup:", e);
          }
        };
        registerOwnerBackup();
      } else if (!resolvedOwnerUid) {
        // Secondary authorized user tries to retrieve owner's UID from existing data
        const resolveOwnerUid = async () => {
          try {
            const foundUid = await findExistingWorkspaceUID();
            if (foundUid) {
              console.log("Shared owner workspace UID resolved successfully:", foundUid);
              localStorage.setItem('ff_owner_uid', foundUid);
              setResolvedOwnerUid(foundUid);
            } else {
              console.warn("No existing owner workspace UID detected, using current user id");
              setResolvedOwnerUid(authUser.uid);
            }
          } catch (e) {
            console.warn("Error looking up shared workspace owner:", e);
            setResolvedOwnerUid(authUser.uid);
          }
        };
        resolveOwnerUid();
      }
    }
  }, [authUser, resolvedOwnerUid]);

  // Real-time Firestore sync and automatic baseline bootstrap migration
  useEffect(() => {
    if (authUser && isFirebaseActive()) {
      // Test the connection as required by rules
      testFirestoreConnection();

      // Guard: If the user is secondary (not Renato) and we haven't resolved the owner's UID yet, wait
      const isRenato = authUser.email.trim().toLowerCase() === 'renato.silvino10@gmail.com';
      if (!isRenato && !resolvedOwnerUid) {
        return;
      }

      const syncUid = getFirebaseSyncUid();

      // Subscribe to Categories
      const unsubCats = syncCategories(syncUid, (cats) => {
        if (cats.length === 0) {
          const local = localStorage.getItem('ff_categories');
          let currentList = DEFAULT_CATEGORIES;
          if (local) {
            try { currentList = JSON.parse(local); } catch (e) {}
          }
          currentList.forEach((c) => {
            addOrUpdateCategory(syncUid, c);
          });
        } else {
          setCategories(cats);
        }
      });

      // Subscribe to Transactions
      const unsubTxs = syncTransactions(syncUid, (txs) => {
        if (txs.length === 0) {
          const local = localStorage.getItem('ff_transactions');
          let currentList = generateInitialTransactions();
          if (local) {
            try { currentList = JSON.parse(local); } catch (e) {}
          }
          currentList.forEach((t) => {
            addOrUpdateTransaction(syncUid, t);
          });
        } else {
          setTransactions(txs);
        }
      });

      // Subscribe to Goals
      const unsubGoals = syncGoals(syncUid, (goalsList) => {
        if (goalsList.length === 0) {
          const local = localStorage.getItem('ff_goals');
          let currentList = INITIAL_GOALS;
          if (local) {
            try { currentList = JSON.parse(local); } catch (e) {}
          }
          currentList.forEach((g) => {
            addOrUpdateGoal(syncUid, g);
          });
        } else {
          setGoals(goalsList);
        }
      });

      // Subscribe to Module Settings
      const unsubModules = syncModuleSettings(syncUid, (mods) => {
        setModuleSettings(mods);
      });

      return () => {
        unsubCats();
        unsubTxs();
        unsubGoals();
        unsubModules();
      };
    } else {
      // Offline fallback: reload local variables
      const localTxs = localStorage.getItem('ff_transactions');
      if (localTxs) {
        try { setTransactions(JSON.parse(localTxs)); } catch (e) {}
      } else {
        setTransactions(generateInitialTransactions());
      }
      const localCats = localStorage.getItem('ff_categories');
      if (localCats) {
        try { setCategories(JSON.parse(localCats)); } catch (e) {}
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
      const localGoals = localStorage.getItem('ff_goals');
      if (localGoals) {
        try { setGoals(JSON.parse(localGoals)); } catch (e) {}
      } else {
        setGoals(INITIAL_GOALS);
      }
    }
  }, [authUser]);

  // Actions
  const handleAddTransaction = async (newTxData: Omit<Transaction, 'id' | 'month'>) => {
    const baseYear = newTxData.year || selectedYear;

    // 1. Weekly Recurrence Handler
    if (newTxData.recurring && newTxData.recurrenceType === 'semanal') {
      const weeklyDay = newTxData.weeklyDay || 'Segunda';
      const targetDayOfWeek = WEEKDAY_MAP[weeklyDay] ?? 1;

      // Determine initial start date
      let startDate: Date;
      if (newTxData.recurrenceStartDate && /^\d{4}-\d{2}-\d{2}$/.test(newTxData.recurrenceStartDate)) {
        const [sy, sm, sd] = newTxData.recurrenceStartDate.split('-').map(Number);
        startDate = new Date(sy, sm - 1, sd, 12, 0, 0);
      } else {
        const sMonthIndex = MONTHS.indexOf(selectedMonth);
        const validMonthIndex = sMonthIndex >= 0 ? sMonthIndex : 0;
        startDate = new Date(baseYear, validMonthIndex, 1, 12, 0, 0);
      }

      // Advance cursor to the first occurrence on or after startDate that falls on targetDayOfWeek
      const cursor = new Date(startDate.getTime());
      while (cursor.getDay() !== targetDayOfWeek) {
        cursor.setDate(cursor.getDate() + 1);
      }

      const generatedWeeklyTxs: Transaction[] = [];
      const hasCount = !!(newTxData.installmentsCount && newTxData.installmentsCount > 1);
      const count = hasCount ? newTxData.installmentsCount! : 0;

      let index = 1;
      while (true) {
        const curYear = cursor.getFullYear();
        const curMonthIndex = cursor.getMonth();
        const curMonthName = MONTHS[curMonthIndex];
        const curDayStr = String(cursor.getDate()).padStart(2, '0');

        const txId = `tx-${Date.now()}-${Math.random()}-wk-${index}`;
        const desc = hasCount 
          ? `${newTxData.description} (${index}/${count})` 
          : newTxData.description;

        const wTx: Transaction = {
          ...newTxData,
          id: txId,
          description: desc,
          dueDate: curDayStr,
          month: curMonthName,
          year: curYear,
          weeklyDay: weeklyDay,
          recurrenceType: 'semanal',
          recurrenceStartDate: newTxData.recurrenceStartDate,
          installmentsCount: hasCount ? count : undefined,
          installmentNumber: hasCount ? index : undefined,
          status: index === 1 ? newTxData.status : ('Planejado' as const),
        };

        generatedWeeklyTxs.push(wTx);

        if (hasCount) {
          if (index >= count) break;
        } else {
          // Generate occurrences through the end of baseYear, with at least 8 occurrences if starting near end of year, max 52
          if ((curYear > baseYear && index >= 8) || (curYear === baseYear && curMonthIndex === 11 && cursor.getDate() + 7 > 31) || index >= 52) {
            break;
          }
        }

        cursor.setDate(cursor.getDate() + 7);
        index++;
      }

      if (authUser && isFirebaseActive()) {
        const dbUid = getFirebaseSyncUid();
        for (const tx of generatedWeeklyTxs) {
          await addOrUpdateTransaction(dbUid, tx);
        }
      } else {
        setTransactions(prev => [...generatedWeeklyTxs, ...prev]);
      }
      return;
    }

    // 2. Support for custom installment count when payment is recurring monthly
    if (newTxData.recurring && newTxData.installmentsCount && newTxData.installmentsCount > 1) {
      const N = newTxData.installmentsCount;
      const startIndex = MONTHS.indexOf(selectedMonth);
      const generatedTxs: Transaction[] = [];

      for (let i = 1; i <= N; i++) {
        const s = i - 1;
        const monthIndex = (startIndex + s) % 12;
        const yearOffset = Math.floor((startIndex + s) / 12);
        const targetMonth = MONTHS[monthIndex];
        const targetYear = baseYear + yearOffset;

        const installmentTx: Transaction = {
          ...newTxData,
          id: `tx-${Date.now()}-${Math.random()}-inst-${i}`,
          description: `${newTxData.description} (${i}/${N})`,
          month: targetMonth,
          year: targetYear,
          status: i === 1 ? newTxData.status : ('Planejado' as const),
          installmentNumber: i,
          installmentsCount: N,
        };
        generatedTxs.push(installmentTx);
      }

      if (authUser && isFirebaseActive()) {
        const dbUid = getFirebaseSyncUid();
        for (const tx of generatedTxs) {
          await addOrUpdateTransaction(dbUid, tx);
        }
      } else {
        setTransactions(prev => {
          return [...generatedTxs, ...prev];
        });
      }
      return;
    }

    // 3. Single transaction or continuous monthly recurrence
    const newTx: Transaction = {
      ...newTxData,
      id: `tx-${Date.now()}-${Math.random()}`,
      month: selectedMonth,
      year: baseYear,
    };

    if (authUser && isFirebaseActive()) {
      const dbUid = getFirebaseSyncUid();
      await addOrUpdateTransaction(dbUid, newTx);
      
      // If recurring is checked, propagate based on selected recurrence type
      if (newTxData.recurring) {
        const rType = newTxData.recurrenceType || 'mensal';
        if (rType === 'mensal') {
          const startIndex = MONTHS.indexOf(selectedMonth);
          const futureMonths = MONTHS.slice(startIndex + 1);
          for (const m of futureMonths) {
            const clone: Transaction = {
              ...newTx,
              id: `tx-${Date.now()}-${Math.random()}-${m}`,
              month: m,
              status: 'Planejado' as const,
              year: newTx.year,
            };
            await addOrUpdateTransaction(dbUid, clone);
          }
        }
      }
    } else {
      setTransactions(prev => {
        let updated = [newTx, ...prev];
        if (newTxData.recurring) {
          const rType = newTxData.recurrenceType || 'mensal';
          if (rType === 'mensal') {
            const startIndex = MONTHS.indexOf(selectedMonth);
            const futureMonths = MONTHS.slice(startIndex + 1);
            const clones = futureMonths.map(m => ({
              ...newTx,
              id: `tx-${Date.now()}-${Math.random()}-${m}`,
              month: m,
              status: 'Planejado' as const,
              year: newTx.year,
            }));
            updated = [...updated, ...clones];
          }
        }
        return updated;
      });
    }
  };

  const handleUpdateTransaction = async (
    id: string,
    updatedFields: Partial<Transaction>,
    updateScope: RecurringUpdateScope = 'all'
  ) => {
    const existingTx = transactions.find(t => t.id === id);
    if (!existingTx) return;

    const isRecurring = existingTx.recurring;
    let relatedUpdates: { id: string; updates: Partial<Transaction> }[] = [];

    if (isRecurring && updateScope !== 'single') {
      const related =
        updateScope === 'future'
          ? getFutureRelatedRecurringTransactions(existingTx, transactions, selectedYear)
          : getRelatedRecurringTransactions(existingTx, transactions);

      const isPostponedEdit = Boolean(updatedFields.description?.includes('(Postergado)'));

      relatedUpdates = related.map(other => {
        const otherUpdates: Partial<Transaction> = {};
        if ('description' in updatedFields && updatedFields.description && !isPostponedEdit) {
          if (existingTx.installmentsCount && existingTx.installmentsCount > 1) {
            const newBaseDesc = updatedFields.description.replace(/\s*\(\d+\/\d+\)$/, '').trim();
            otherUpdates.description = `${newBaseDesc} (${other.installmentNumber}/${other.installmentsCount})`;
          } else {
            otherUpdates.description = updatedFields.description;
          }
        }
        if ('category' in updatedFields) otherUpdates.category = updatedFields.category;
        if ('subCategory' in updatedFields) otherUpdates.subCategory = updatedFields.subCategory;
        if ('amount' in updatedFields) otherUpdates.amount = updatedFields.amount;
        if ('dueDate' in updatedFields && existingTx.recurrenceType !== 'semanal' && !isPostponedEdit) {
          otherUpdates.dueDate = updatedFields.dueDate;
        }
        if ('weeklyDay' in updatedFields) otherUpdates.weeklyDay = updatedFields.weeklyDay;
        if ('assignee' in updatedFields) otherUpdates.assignee = updatedFields.assignee;
        if ('recurring' in updatedFields) otherUpdates.recurring = updatedFields.recurring;
        if ('recurrenceType' in updatedFields) otherUpdates.recurrenceType = updatedFields.recurrenceType;
        if ('mealBenefitType' in updatedFields) otherUpdates.mealBenefitType = updatedFields.mealBenefitType;

        return { id: other.id, updates: otherUpdates };
      });
    }

    if (authUser && isFirebaseActive()) {
      const dbUid = getFirebaseSyncUid();
      const promises: Promise<void>[] = [
        addOrUpdateTransaction(dbUid, { ...existingTx, ...updatedFields }),
      ];

      for (const item of relatedUpdates) {
        const orig = transactions.find(t => t.id === item.id);
        if (orig) {
          promises.push(addOrUpdateTransaction(dbUid, { ...orig, ...item.updates }));
        }
      }

      await Promise.all(promises);
    } else {
      setTransactions(prev => prev.map(t => {
        if (t.id === id) {
          return { ...t, ...updatedFields };
        }
        const relUpdate = relatedUpdates.find(item => item.id === t.id);
        if (relUpdate) {
          return { ...t, ...relUpdate.updates };
        }
        return t;
      }));
    }
  };

  const handleDeleteTransaction = async (id: string | string[]) => {
    const ids = Array.isArray(id) ? id : [id];
    // Optimistic local update for instantaneous UI response
    setTransactions(prev => prev.filter(t => !ids.includes(t.id)));
    if (authUser && isFirebaseActive()) {
      try {
        await deleteTransactionsBatch(ids);
      } catch (error) {
        console.error("Error deleting transactions", ids, "from database:", error);
      }
    }
  };

  const handleClearMonthTransactions = async (month: string) => {
    // Optimistic local update for instantaneous UI response
    setTransactions(prev => prev.filter(t => t.month !== month));
    if (authUser && isFirebaseActive()) {
      const monthTxIds = transactions.filter(t => t.month === month).map(t => t.id);
      try {
        await deleteTransactionsBatch(monthTxIds);
      } catch (error) {
        console.error("Error clearing month transactions from database:", error);
      }
    }
  };

  const handleToggleStatus = async (id: string) => {
    const t = transactions.find(tx => tx.id === id);
    if (!t) return;
    const nextStatus = t.status === 'Planejado' ? 'Realizado' : 'Planejado';
    
    if (authUser && isFirebaseActive()) {
      await addOrUpdateTransaction(getFirebaseSyncUid(), { ...t, status: nextStatus });
    } else {
      setTransactions(prev => prev.map(tx => {
        if (tx.id === id) {
          return { ...tx, status: nextStatus };
        }
        return tx;
      }));
    }
  };

  // Automated cascade recalculation: on previous month value alteration, auto modify subsequent months
  const handleCascadeChange = async (description: string, amount: number) => {
    if (authUser && isFirebaseActive()) {
      const crIndex = MONTHS.indexOf(selectedMonth);
      const targets = transactions.filter(t => t.description === description && t.recurring && MONTHS.indexOf(t.month) > crIndex && t.status === 'Planejado');
      for (const t of targets) {
        await addOrUpdateTransaction(getFirebaseSyncUid(), { ...t, amount });
      }
    } else {
      setTransactions(prev => prev.map(t => {
        // Find subsequent months that contain the exact same descriptions, and are planned/recurrent
        const crIndex = MONTHS.indexOf(selectedMonth);
        const tIndex = MONTHS.indexOf(t.month);
        
        if (t.description === description && t.recurring && tIndex > crIndex && t.status === 'Planejado') {
          return { ...t, amount: amount };
        }
        return t;
      }));
    }
  };

  // Copy seluruh layout budget from an arbitrary selected month into the current selected month
  const handleCloneFromMonth = async (sourceMonth: string) => {
    const sourceTxs = transactions.filter(t => t.month === sourceMonth);
    if (sourceTxs.length === 0) {
      alert(`O mês de ${sourceMonth} não possui lançamentos para copiar.`);
      return;
    }

    if (authUser && isFirebaseActive()) {
      // Clear current selected month's transactions first to prevent duplicates
      const currentMonthDbTxs = transactions.filter(t => t.month === selectedMonth);
      const dbUid = getFirebaseSyncUid();
      for (const t of currentMonthDbTxs) {
        await deleteTransactionFromDb(t.id);
      }
      // Add clones
      for (const t of sourceTxs) {
        const cloneId = `tx-${Date.now()}-${Math.random()}-${selectedMonth}`;
        await addOrUpdateTransaction(dbUid, {
          ...t,
          id: cloneId,
          month: selectedMonth,
          status: 'Planejado' as const
        });
      }
    } else {
      setTransactions(prev => {
        // Clear current selected month's recurrent transactions to prevent duplicates
        const cleaned = prev.filter(t => t.month !== selectedMonth);
        
        // Map clones
        const cloned = sourceTxs.map(t => ({
          ...t,
          id: `tx-${Date.now()}-${Math.random()}-${selectedMonth}`,
          month: selectedMonth,
          status: 'Planejado' as const // start cloned entries as planned
        }));

        return [...cleaned, ...cloned];
      });
    }
  };

  // Replicate currently configured month values to the ENTIRE annual budget
  const handlePropagateToAllMonths = async () => {
    const currentMonthTxs = transactions.filter(t => t.month === selectedMonth);
    if (currentMonthTxs.length === 0) {
      alert(`O mês de ${selectedMonth} está totalmente limpo. Impossível replicar.`);
      return;
    }

    if (authUser && isFirebaseActive()) {
      // Clear other months
      const otherMonthsTxs = transactions.filter(t => t.month !== selectedMonth);
      for (const t of otherMonthsTxs) {
        await deleteTransactionFromDb(t.id);
      }
      // Replicate
      let idCounter = 1;
      const dbUid = getFirebaseSyncUid();
      for (const m of MONTHS) {
        if (m !== selectedMonth) {
          for (const t of currentMonthTxs) {
            const clone: Transaction = {
              ...t,
              id: `tx-rep-${idCounter++}-${m}-${Date.now()}`,
              month: m,
              status: 'Planejado' as const
            };
            await addOrUpdateTransaction(dbUid, clone);
          }
        }
      }
    } else {
      setTransactions(() => {
        const newList: Transaction[] = [];
        let idCounter = 1;

        MONTHS.forEach((m) => {
          if (m === selectedMonth) {
            // Keep actual currently configured variables
            newList.push(...currentMonthTxs);
          } else {
            // Build mapped clones for other months
            currentMonthTxs.forEach(t => {
              newList.push({
                ...t,
                id: `tx-rep-${idCounter++}-${m}-${Date.now()}`,
                month: m,
                status: 'Planejado' // Reset status for future clones
              });
            });
          }
        });

        return newList;
      });
    }
    alert("Estrutura financeira sincronizada com o ano inteiro!");
  };

  // Category limitations editor
  const handleUpdateCategoryLimit = async (categoryId: string, limit: number) => {
    if (authUser && isFirebaseActive()) {
      const existingCat = categories.find(c => c.id === categoryId);
      if (existingCat) {
        await addOrUpdateCategory(getFirebaseSyncUid(), { ...existingCat, limit });
      }
    } else {
      setCategories(prev => prev.map(c => {
        if (c.id === categoryId) {
          return { ...c, limit: limit };
        }
        return c;
      }));
    }
  };

  // Category editing administration helpers
  const handleAddCategory = async (newCat: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...newCat,
      id: `cat-${Date.now()}-${Math.random()}`
    };
    if (authUser && isFirebaseActive()) {
      await addOrUpdateCategory(getFirebaseSyncUid(), newCategory);
    } else {
      setCategories(prev => [...prev, newCategory]);
    }
  };

  const handleUpdateCategory = async (id: string, updatedFields: Partial<Category>) => {
    if (authUser && isFirebaseActive()) {
      const existingCat = categories.find(c => c.id === id);
      if (existingCat) {
        await addOrUpdateCategory(getFirebaseSyncUid(), { ...existingCat, ...updatedFields });
      }
    } else {
      setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updatedFields } : c));
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const targetCat = categories.find(c => c.id === id);
    if (!targetCat) return;

    if (authUser && isFirebaseActive()) {
      await deleteCategoryFromDb(id);
      // Soft map associated transactions on Firestore to 'Outros'
      const associated = transactions.filter(t => t.category === targetCat.name);
      const dbUid = getFirebaseSyncUid();
      for (const t of associated) {
        await addOrUpdateTransaction(dbUid, { ...t, category: 'Outros' });
      }
    } else {
      setCategories(prev => prev.filter(c => c.id !== id));
      // Soft map associated transactions to 'Outros' to preserve financial history
      setTransactions(prev => prev.map(t => t.category === targetCat.name ? { ...t, category: 'Outros' } : t));
    }
  };

  // Assignee editing administration helpers
  const handleAddAssignee = (name: string) => {
    setAssignees(prev => [...prev, name]);
  };

  const handleUpdateAssignee = (index: number, newName: string) => {
    const oldName = assignees[index];
    setAssignees(prev => {
      const updated = [...prev];
      updated[index] = newName;
      return updated;
    });
    // Cascade update assignee identifiers dynamically on ledger transactions
    setTransactions(prev => prev.map(t => t.assignee === oldName ? { ...t, assignee: newName } : t));
  };

  const handleDeleteAssignee = (name: string) => {
    setAssignees(prev => prev.filter(item => item !== name));
    // Reset deleted assignee to "Renato" on existing transactions
    setTransactions(prev => prev.map(t => t.assignee === name ? { ...t, assignee: 'Renato' } : t));
  };

  // Saving Goals
  const handleAddGoal = async (newGoalData: Omit<FinancialGoal, 'id'>) => {
    const newGoal: FinancialGoal = {
      ...newGoalData,
      id: `g-${Date.now()}-${Math.random()}`
    };
    if (authUser && isFirebaseActive()) {
      await addOrUpdateGoal(getFirebaseSyncUid(), newGoal);
    } else {
      setGoals(prev => [...prev, newGoal]);
    }
  };

  const handleUpdateGoalContribution = async (goalId: string, diff: number) => {
    const g = goals.find(goal => goal.id === goalId);
    if (!g) return;
    const nextAmt = Math.max(0, g.current + diff);

    if (authUser && isFirebaseActive()) {
      await addOrUpdateGoal(getFirebaseSyncUid(), { ...g, current: nextAmt });
    } else {
      setGoals(prev => prev.map(goal => {
        if (goal.id === goalId) {
          return { ...goal, current: nextAmt };
        }
        return goal;
      }));
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (confirm("Deseja realmente remover esta meta de investimento familiar?")) {
      if (authUser && isFirebaseActive()) {
        await deleteGoalFromDb(goalId);
      } else {
        setGoals(prev => prev.filter(g => g.id !== goalId));
      }
    }
  };

  // Full app reset button for demo/testing purposes
  const handleResetData = async () => {
    if (confirm("Deseja redefinir todo o aplicativo? Isso apagará todas as edições locais e restaurará os dados demonstrativos padrão.")) {
      if (authUser && isFirebaseActive()) {
        const dbUid = getFirebaseSyncUid();
        // Clear firebase records
        for (const t of transactions) {
          await deleteTransactionFromDb(t.id);
        }
        for (const c of categories) {
          await deleteCategoryFromDb(c.id);
        }
        for (const g of goals) {
          await deleteGoalFromDb(g.id);
        }
        // Bootstrap defaults
        const defaultTxs = generateInitialTransactions();
        for (const t of defaultTxs) {
          await addOrUpdateTransaction(dbUid, t);
        }
        for (const c of DEFAULT_CATEGORIES) {
          await addOrUpdateCategory(dbUid, c);
        }
        for (const g of INITIAL_GOALS) {
          await addOrUpdateGoal(dbUid, g);
        }
      } else {
        localStorage.removeItem('ff_transactions');
        localStorage.removeItem('ff_categories');
        localStorage.removeItem('ff_goals');
        localStorage.removeItem('ff_assignees');
        setTransactions(generateInitialTransactions());
        setCategories(DEFAULT_CATEGORIES);
        setGoals(INITIAL_GOALS);
        setAssignees(['Renato']);
      }
      setSelectedMonth('Maio');
      setActiveTab('planner');
    }
  };

  const yearFilteredTransactions = useMemo(() => {
    return transactions.filter(t => (t.year || 2026) === selectedYear);
  }, [transactions, selectedYear]);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between gap-6">
      <div className="space-y-6">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 pb-4 border-b border-[#D9D7CE]/60">
          <div className="bg-[#5A5A40] p-2.5 rounded-xl shadow-sm border border-[#4A4A33]/20 shrink-0">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-serif font-black tracking-tight text-[#4A4A35]">
                Personal Control Finance
              </h1>
              <span className="bg-[#7A8F7A]/20 text-[#526352] font-semibold text-[8px] uppercase px-1 py-0.2 rounded border border-[#7A8F7A]/30">
                Família
              </span>
            </div>
            <p className="text-[10px] text-[#7A786B] font-bold flex items-center gap-1">
              Felicidade & Economia
              <Heart className="w-2.5 h-2.5 text-[#C1664A] fill-current" />
            </p>
          </div>
        </div>

        {/* Global Active Filters / Dropdowns inside Sidebar */}
        <div className="space-y-3 bg-[#F2EFE8]/70 p-3.5 rounded-2xl border border-[#D9D7CE]/40">
          <span className="text-[9px] uppercase font-black text-[#7A786B] block tracking-wider">Período Ativo</span>
          
          {/* Active Month Dropdown */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[#8C8A7B]">Mês Selecionado:</label>
            <div className="bg-white rounded-xl border border-[#D9D7CE] px-2.5 py-1.5 flex items-center shadow-3xs">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent border-none text text-[#5A5A40] font-extrabold text-xs w-full outline-none cursor-pointer"
              >
                {MONTHS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Year Dropdown */}
          {availableYears.length > 1 ? (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-[#8C8A7B]">Ano Selecionado:</label>
              <div className="bg-white rounded-xl border border-[#D9D7CE] px-2.5 py-1.5 flex items-center shadow-3xs">
                <select 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="bg-transparent border-none text-[#5A5A40] font-extrabold text-xs w-full outline-none cursor-pointer"
                >
                  {availableYears.map(yr => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}
        </div>

        {/* Navigation Tabs Menu */}
        <nav className="space-y-1.5 flex flex-col">
          <span className="text-[9px] uppercase font-black text-[#7A786B] block tracking-wider pl-1.5 mb-1.5">Menu Principal</span>
          
          <button 
            onClick={() => {
              setShowLanding(true);
              setIsSidebarOpen(false);
            }}
            className="w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70"
          >
            <Compass className="w-4 h-4 shrink-0 text-[#C1664A]" />
            <span className="truncate font-sans">Apresentação / Vendas</span>
          </button>

          {moduleSettings.menuPlanner && (
            <button 
              onClick={() => {
                setActiveTab('planner');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'planner' || activeTab === 'calendar'
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">1. Contas & Lançamentos</span>
            </button>
          )}

          {moduleSettings.menuDashboard && (
            <button 
              onClick={() => {
                setActiveTab('dashboard');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">2. Visão Geral & Métricas</span>
            </button>
          )}

          {moduleSettings.menuBudgets && (
            <button 
              onClick={() => {
                setActiveTab('budgets');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'budgets' 
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <Target className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">3. Limites & Metas</span>
            </button>
          )}

          {moduleSettings.menuShopping && (
            <button 
              onClick={() => {
                setActiveTab('shopping');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'shopping' 
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">4. Lista de Compras</span>
            </button>
          )}

          {moduleSettings.menuSimulator && (
            <button 
              onClick={() => {
                setActiveTab('simulator');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'simulator' 
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <TrendingUp className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">5. Simulador Família</span>
            </button>
          )}

          <div className="pt-2 border-t border-[#D9D7CE]/30 mt-2">
            <button 
              onClick={() => {
                setActiveTab('settings');
                setIsSidebarOpen(false);
              }}
              className={`w-full py-2.5 px-3.5 font-bold text-xs transition-all uppercase tracking-wider rounded-xl flex items-center gap-3 text-left border border-transparent cursor-pointer ${
                activeTab === 'settings' 
                  ? 'bg-[#5A5A40] text-white font-black shadow-xs' 
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] hover:bg-[#F2EFE8]/70'
              }`}
            >
              <SettingsIcon className="w-4 h-4 shrink-0" />
              <span className="truncate font-sans">Configurações</span>
            </button>
          </div>
        </nav>
      </div>

      <div className="space-y-4 pt-4 border-t border-[#D9D7CE]/60">
        {/* Google User Avatar Profile Section */}
        <div>
          {authUser ? (
            <div className="space-y-1.5">
              <div className="bg-[#F2EFE8] border border-[#D9D7CE]/80 p-2.5 rounded-xl flex items-center justify-between shadow-3xs" title={authUser.email}>
                <div className="flex items-center gap-2 overflow-hidden">
                  <img 
                    src={authUser.photoURL} 
                    alt="Avatar" 
                    className="w-7 h-7 rounded-full border border-[#7A8F7A] shadow-3xs shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[11px] font-extrabold text-[#5A5A40] truncate max-w-[80px]">
                    {authUser.name.split(' ')[0]}
                  </span>
                </div>
                <button 
                  onClick={async () => {
                    await logoutUserReal();
                    setAuthUser(null);
                    setShowLanding(true);
                  }}
                  className="text-[10px] text-[#C1664A] hover:text-rose-800 font-extrabold cursor-pointer hover:underline pl-1 shrink-0"
                >
                  Sair
                </button>
              </div>
              
              {userBilling && (
                <div className="flex items-center justify-between text-[9px] font-bold px-2 py-1 bg-white/50 rounded-lg border border-[#D9D7CE]/40 shadow-3xs">
                  <span className="text-stone-500">Status Conta:</span>
                  <span className={`uppercase text-[8px] font-black px-1.5 py-0.5 rounded leading-none ${
                    userBilling.status === 'active' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : userBilling.status === 'trial' 
                      ? 'bg-amber-100 text-amber-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {userBilling.status === 'active' ? 'Premium' : userBilling.status === 'trial' ? 'Trial' : 'Pendente'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                disabled={isAuthLoading}
                onClick={async () => {
                  try {
                    setIsAuthLoading(true);
                    const user = await loginWithGoogleReal();
                    setAuthUser(user);
                  } catch (e) {
                    alert("O login falhou. Por favor, verifique se popups estão habilitadas e tente de novo.");
                  } finally {
                    setIsAuthLoading(false);
                  }
                }}
                className="w-full bg-[#5A5A40] hover:bg-[#4A4A33] text-white border border-[#4A4A33]/20 py-2 px-3 rounded-xl font-extrabold text-[11px] transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-2xs disabled:opacity-50"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Entrar com Google</span>
              </button>
            </div>
          )}
        </div>

        {/* Current Date box */}
        <div className="flex items-center gap-2 bg-white/65 border border-[#D9D7CE] rounded-xl px-3 py-2 font-mono text-[11px]">
          <CalendarDays className="w-3.5 h-3.5 text-[#5A5A40] shrink-0" />
          <div className="flex-grow">
            <span className="text-[#8C8A7B] font-bold text-[9px] uppercase tracking-wider block leading-none mb-0.5">Data e Hora Atual:</span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-extrabold text-[#5A5A40]">{formattedDate}</span>
              <span className="text-[#8C8A7B] font-medium">•</span>
              <span className="font-bold text-indigo-700 tracking-wider">{formattedTime}</span>
            </div>
          </div>
        </div>

        {/* Reset / backup and small notes */}
        <div className="flex items-center justify-between gap-2">
          <button 
            onClick={wrapSec(handleResetData)}
            className="flex-grow bg-[#F2EFE8] hover:bg-[#EBE9E0] text-[#7A786B] hover:text-[#5A5A40] border border-[#D9D7CE] font-bold text-[10px] py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            title="Redefinir Dados Demonstrativos"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Resetar Dados</span>
          </button>
        </div>
      </div>
    </div>
  );

  // 1. If not logged in, force user to stay on the Landing/Login Page and never render any layout or data
  if (!authUser) {
    return (
      <LandingPage 
        authUser={null}
        onLoginSuccess={(user) => {
          setAuthUser(user);
        }}
        onEnterDashboard={() => {
          setShowLanding(false);
          setActiveTab('dashboard');
        }}
        isAdmin={false}
      />
    );
  }

  // 2. If logged in but email is not authorized, block completely with Restricted Access screen
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F9F8F4] text-[#3D3D3D] flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-[#D9D7CE]/80 rounded-[2rem] p-8 text-center shadow-lg space-y-6 animate-fadeIn">
          <div className="inline-flex p-4 bg-rose-50 text-rose-600 rounded-full border border-rose-100">
            <Shield className="w-12 h-12" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-black text-[#4A4A35]">Acesso Restrito</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Esta é uma plataforma privada de controle financeiro familiar. Seu e-mail <strong className="text-[#C1664A]">{authUser.email}</strong> não está na lista de contas autorizadas.
            </p>
          </div>
          
          <div className="p-4 bg-[#F2EFE8]/70 border border-[#D9D7CE] rounded-2xl text-left text-xs space-y-2 text-[#5A5A40] font-medium">
            <span className="font-extrabold uppercase tracking-wider block">Acesso Permitido Apenas Para:</span>
            <ul className="list-disc pl-4 space-y-1">
              <li>renato.silvino10@gmail.com</li>
              <li>tanantes@gmail.com</li>
            </ul>
          </div>
          
          <div className="pt-2">
            <button
              onClick={async () => {
                await logoutUserReal();
                setAuthUser(null);
                setShowLanding(true);
              }}
              className="w-full bg-[#C1664A] hover:bg-[#A9543A] text-white font-extrabold text-xs py-3.5 px-4 rounded-xl shadow-xs transition-all cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 text-white" />
              <span>Sair / Trocar de Conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showLanding) {
    return (
      <LandingPage 
        authUser={authUser}
        onLoginSuccess={(user) => {
          setAuthUser(user);
        }}
        onEnterDashboard={() => {
          setShowLanding(false);
          setActiveTab('dashboard');
        }}
        isAdmin={isAdmin}
      />
    );
  }

  // Paywall interceptor if trial has expired or subscription is inactive/suspended
  if (!isSubscriptionValid) {
    return (
      <Paywall 
        authUser={authUser as any}
        userBilling={userBilling}
        onLogout={async () => {
          await logoutUserReal();
          setAuthUser(null);
          setShowLanding(true);
        }}
        onRefreshBilling={handleRefreshBilling}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-[#F9F8F4] text-[#3D3D3D] flex flex-col md:flex-row font-sans select-none antialiased ${themeClass}`}>
      
      {/* Mobile Sticky Header */}
      <header className="md:hidden bg-[#EBE9E0] text-[#3D3D3D] sticky top-0 z-40 border-b border-[#D9D7CE] shadow-xs flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-1.5 bg-white/80 rounded-lg border border-[#D9D7CE] text-[#5A5A40] cursor-pointer hover:bg-white transition-colors animate-fadeIn"
            title="Abrir Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-[#5A5A40]" />
            <h1 className="text-sm font-serif font-black tracking-tight text-[#4A4A35]">
              Personal Control Finance
            </h1>
          </div>
        </div>

        {/* Monthly Quick Select on Mobile Right */}
        <div className="flex items-center gap-2">
          <span className="bg-[#7A8F7A]/20 text-[#526352] font-extrabold text-[9px] px-2 py-1 rounded border border-[#7A8F7A]/30">
            {selectedMonth}
          </span>
          {authUser && (
            <img 
              src={authUser.photoURL} 
              alt="Avatar" 
              className="w-6 h-6 rounded-full border border-[#7A8F7A] shadow-3xs"
              referrerPolicy="no-referrer"
            />
          )}
        </div>
      </header>

      {/* Mobile Sidebar Slider Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop screen filter */}
          <div 
            className="fixed inset-0 bg-[#3D3D3D]/35 backdrop-blur-[2px] transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          />
          
          {/* Slider Drawer drawer panel */}
          <div className="relative flex flex-col w-64 max-w-xs bg-[#EBE9E0] p-5 shadow-2xl h-full z-10 border-r border-[#D9D7CE] animate-fadeIn">
            {/* Close trigger button inside Drawer */}
            <div className="absolute top-4 right-4 z-20">
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg bg-white/70 text-[#C1664A] hover:bg-white cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Content holder */}
            <div className="flex-1 overflow-y-auto pr-1 no-scrollbar pt-2 h-full">
              {renderSidebarContent()}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Persistent Left Sidebar Column */}
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-[#EBE9E0] border-r border-[#D9D7CE] text-[#3D3D3D] p-5 shrink-0 overflow-y-auto no-scrollbar">
        {renderSidebarContent()}
      </aside>

      {/* Main Viewport Content panel */}
      <div className="flex-grow flex flex-col min-h-screen overflow-x-hidden md:max-h-screen md:overflow-y-auto">
        <main className="flex-grow w-full mx-auto px-4 sm:px-6 py-6 md:py-8 lg:px-8">
          
          {isWithinGracePeriod && (
            <div className="mb-6 bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-3xs animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="bg-rose-100 p-2 rounded-xl text-rose-800">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-rose-950 font-sans">Atenção: Período de Carência Ativo (5 dias)</h4>
                  <p className="text-xs text-rose-700 font-medium font-sans">
                    Sua assinatura expirou em {userBilling?.subscriptionExpiresAt ? new Date(userBilling.subscriptionExpiresAt).toLocaleDateString() : ''}. Você está no período de carência de 5 dias para regularização. Efetue o pagamento do Pix para evitar a suspensão do acesso.
                  </p>
                </div>
              </div>
              <button
                onClick={handleRefreshBilling}
                className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[11px] py-2 px-3.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap tracking-wider shadow-4xs shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                VERIFICAR PAGAMENTO
              </button>
            </div>
          )}

          {!isAuthorized && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-3xs animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-xl text-amber-800">
                  <Shield className="w-5 h-5 shrink-0" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-900 font-sans">Sessão em Modo de Leitura Apenas (Protegido)</h4>
                  <p className="text-xs text-amber-700 font-medium font-sans">
                    {authUser 
                      ? `Você está logado como ${authUser.email}, mas esta conta não está na lista de acessos autorizados.` 
                      : "Nenhum usuário Google autenticado. Entre com uma conta autorizada para realizar edições."}
                  </p>
                </div>
              </div>
              {!authUser ? (
                <button
                  onClick={async () => {
                    setShowEmailLogin(true);
                    setIsSidebarOpen(true);
                    try {
                      const user = await loginWithGoogleReal();
                      setAuthUser(user);
                    } catch (e) {
                      console.log("Google pop-up closed, email/password container opened in sidebar.");
                    }
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[11px] py-2 px-3.5 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap tracking-wider shadow-4xs shrink-0"
                  title="Conecte com Google ou use o formulário de E-mail/Senha expandido no menu lateral"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  ENTRAR AGORA
                </button>
              ) : null}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <Dashboard 
              selectedMonth={selectedMonth}
              transactions={yearFilteredTransactions}
              categories={categories}
              goals={goals}
              onToggleStatus={wrapSec(handleToggleStatus)}
              onNavigateToTab={setActiveTab}
              onSetMonth={setSelectedMonth}
              assignees={assignees}
              theme={appTheme}
              moduleSettings={moduleSettings}
            />
          )}

          {(activeTab === 'planner' || activeTab === 'calendar') && (
            <AccountPlanner 
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              transactions={transactions}
              categories={categories}
              assignees={assignees}
              onAddTransaction={wrapSec(handleAddTransaction)}
              onUpdateTransaction={wrapSec(handleUpdateTransaction)}
              onDeleteTransaction={wrapSec(handleDeleteTransaction)}
              onToggleStatus={wrapSec(handleToggleStatus)}
              onCascadeChange={wrapSec(handleCascadeChange)}
              onCloneFromMonth={wrapSec(handleCloneFromMonth)}
              onPropagateToAllMonths={wrapSec(handlePropagateToAllMonths)}
              onClearMonthTransactions={wrapSec(handleClearMonthTransactions)}
              onAddCategory={wrapSec(handleAddCategory)}
              moduleSettings={moduleSettings}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsAndGoals 
              selectedMonth={selectedMonth}
              categories={categories}
              goals={goals}
              transactions={yearFilteredTransactions}
              onUpdateCategoryLimit={wrapSec(handleUpdateCategoryLimit)}
              onAddGoal={wrapSec(handleAddGoal)}
              onUpdateGoalContribution={wrapSec(handleUpdateGoalContribution)}
              onDeleteGoal={wrapSec(handleDeleteGoal)}
              moduleSettings={moduleSettings}
            />
          )}

          {activeTab === 'simulator' && (
            <Simulator 
              selectedMonth={selectedMonth}
              transactions={yearFilteredTransactions}
              categories={categories}
              goals={goals}
            />
          )}

          {activeTab === 'proposals' && (
            <ThemeProposals />
          )}

          {activeTab === 'shopping' && (
            <ShoppingList authUser={authUser} isAuthorized={isAuthorized} />
          )}

          {activeTab === 'settings' && (
            <Settings 
              categories={categories}
              transactions={transactions || []}
              assignees={assignees}
              authUser={authUser}
              onAddCategory={wrapSec(handleAddCategory)}
              onUpdateCategory={wrapSec(handleUpdateCategory)}
              onDeleteCategory={wrapSec(handleDeleteCategory)}
              onAddAssignee={wrapSec(handleAddAssignee)}
              onUpdateAssignee={wrapSec(handleUpdateAssignee)}
              onDeleteAssignee={wrapSec(handleDeleteAssignee)}
              onUpdateTransaction={wrapSec(handleUpdateTransaction)}
              onAuthChange={setAuthUser}
              authorizedEmails={authorizedEmails}
              onAddAuthorizedEmail={wrapSec(handleAddAuthorizedEmail)}
              onRemoveAuthorizedEmail={wrapSec(handleRemoveAuthorizedEmail)}
              isAuthorized={isAuthorized}
              isAdmin={isAdmin}
              customUsers={customUsers}
              onAddCustomUser={handleAddCustomUser}
              onUpdateCustomUser={handleUpdateCustomUser}
              onDeleteCustomUser={handleDeleteCustomUser}
            />
          )}

        </main>
      </div>

      {/* Botão Discreto e Painel Modal de Gestão de Módulos (Exclusivo Administrador) */}
      <AdminModuleManagerModal 
        settings={moduleSettings}
        onUpdateSettings={handleUpdateModuleSettings}
        isAdmin={isAdmin}
      />

    </div>
  );
}
