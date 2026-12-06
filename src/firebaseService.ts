import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  getDocFromServer,
  writeBatch,
  limit,
  getDocs
} from 'firebase/firestore';
import { db, auth, isFirebaseActive, handleFirestoreError, OperationType } from './firebase';
import { Transaction, Category, FinancialGoal, ManualUserAccount, ModuleSettings } from './types';
import { DEFAULT_MODULE_SETTINGS } from './mockData';

// Connection validation on startup as requested by verification guidelines
export async function testFirestoreConnection() {
  if (!isFirebaseActive()) return;
  try {
    // Attempt a silent test doc fetch to check connectivity
    const testDoc = doc(db, 'test', 'connection');
    await getDocFromServer(testDoc);
    console.log("Firestore connection test completed.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Firestore client is offline.");
    } else {
      console.log("Firestore connection test: normal permission result (expected on catch-all rules).");
    }
  }
}

// 1. Categories Sync
export function syncCategories(userId: string, onUpdate: (cats: Category[]) => void) {
  if (!isFirebaseActive()) return () => {};
  
  const q = query(collection(db, 'categories'), where('userId', '==', userId));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const categories: Category[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      categories.push({
        id: docSnap.id,
        name: data.name,
        type: data.type,
        limit: data.limit,
        color: data.color,
        subcategories: data.subcategories || [],
      } as Category);
    });
    onUpdate(categories);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  });

  return unsubscribe;
}

export async function addOrUpdateCategory(userId: string, category: Category) {
  if (!isFirebaseActive()) return;
  const path = `categories/${category.id}`;
  try {
    const docRef = doc(db, 'categories', category.id);
    const docData: any = {
      id: category.id,
      name: category.name,
      type: category.type,
      limit: Number(category.limit),
      color: category.color,
      userId: userId,
    };
    if (category.subcategories !== undefined) {
      docData.subcategories = category.subcategories;
    }
    await setDoc(docRef, docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromDb(categoryId: string) {
  if (!isFirebaseActive()) return;
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}


// 2. Transactions Sync
export function syncTransactions(userId: string, onUpdate: (txs: Transaction[]) => void) {
  if (!isFirebaseActive()) return () => {};

  const q = query(collection(db, 'transactions'), where('userId', '==', userId));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const transactions: Transaction[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      transactions.push({
        id: docSnap.id,
        type: data.type,
        description: data.description,
        category: data.category,
        subCategory: data.subCategory || '',
        amount: data.amount,
        dueDate: data.dueDate,
        assignee: data.assignee,
        status: data.status,
        month: data.month,
        recurring: data.recurring,
        recurrenceType: data.recurrenceType,
        year: data.year ? Number(data.year) : 2026,
        installmentsCount: data.installmentsCount ? Number(data.installmentsCount) : undefined,
        installmentNumber: data.installmentNumber ? Number(data.installmentNumber) : undefined,
        mealBenefitType: data.mealBenefitType || undefined,
        weeklyDay: data.weeklyDay || undefined,
        recurrenceStartDate: data.recurrenceStartDate || undefined,
      } as Transaction);
    });
    // Sort transactions by id descending or created timestamp equivalent to match interface expectations
    onUpdate(transactions);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'transactions');
  });

  return unsubscribe;
}

export async function addOrUpdateTransaction(userId: string, tx: Transaction) {
  if (!isFirebaseActive()) return;
  const path = `transactions/${tx.id}`;
  try {
    const docRef = doc(db, 'transactions', tx.id);
    const docData: any = {
      id: tx.id,
      type: tx.type,
      description: tx.description,
      category: tx.category,
      amount: Number(tx.amount),
      dueDate: tx.dueDate,
      assignee: tx.assignee,
      status: tx.status,
      month: tx.month,
      recurring: tx.recurring,
      year: tx.year || 2026,
      userId: userId,
    };
    if (tx.subCategory !== undefined) {
      docData.subCategory = tx.subCategory;
    }
    if (tx.recurrenceType !== undefined) {
      docData.recurrenceType = tx.recurrenceType;
    }
    if (tx.installmentsCount !== undefined) {
      docData.installmentsCount = Number(tx.installmentsCount);
    }
    if (tx.installmentNumber !== undefined) {
      docData.installmentNumber = Number(tx.installmentNumber);
    }
    if (tx.mealBenefitType !== undefined) {
      docData.mealBenefitType = tx.mealBenefitType;
    }
    if (tx.weeklyDay !== undefined) {
      docData.weeklyDay = tx.weeklyDay;
    }
    if (tx.recurrenceStartDate !== undefined) {
      docData.recurrenceStartDate = tx.recurrenceStartDate;
    }
    await setDoc(docRef, docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTransactionFromDb(txId: string) {
  if (!isFirebaseActive()) return;
  const path = `transactions/${txId}`;
  try {
    await deleteDoc(doc(db, 'transactions', txId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteTransactionsBatch(txIds: string[]) {
  if (!isFirebaseActive() || txIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    txIds.forEach((id) => {
      batch.delete(doc(db, 'transactions', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'transactions.batch');
  }
}

// Bulk Upload to migrate or save batch transactions quickly
export async function uploadTransactionsBatch(userId: string, txs: Transaction[]) {
  if (!isFirebaseActive()) return;
  try {
    const batch = writeBatch(db);
    txs.forEach((tx) => {
      const docRef = doc(db, 'transactions', tx.id);
      const docData: any = {
        id: tx.id,
        type: tx.type,
        description: tx.description,
        category: tx.category,
        amount: Number(tx.amount),
        dueDate: tx.dueDate,
        assignee: tx.assignee,
        status: tx.status,
        month: tx.month,
        recurring: tx.recurring,
        year: tx.year || 2026,
        userId: userId,
      };
      if (tx.subCategory !== undefined) {
        docData.subCategory = tx.subCategory;
      }
      if (tx.recurrenceType !== undefined) {
        docData.recurrenceType = tx.recurrenceType;
      }
      if (tx.installmentsCount !== undefined) {
        docData.installmentsCount = Number(tx.installmentsCount);
      }
      if (tx.installmentNumber !== undefined) {
        docData.installmentNumber = Number(tx.installmentNumber);
      }
      if (tx.mealBenefitType !== undefined) {
        docData.mealBenefitType = tx.mealBenefitType;
      }
      if (tx.weeklyDay !== undefined) {
        docData.weeklyDay = tx.weeklyDay;
      }
      if (tx.recurrenceStartDate !== undefined) {
        docData.recurrenceStartDate = tx.recurrenceStartDate;
      }
      batch.set(docRef, docData);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'transactions.batch');
  }
}

// 3. Goals Sync
export function syncGoals(userId: string, onUpdate: (goals: FinancialGoal[]) => void) {
  if (!isFirebaseActive()) return () => {};

  const q = query(collection(db, 'goals'), where('userId', '==', userId));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const goals: FinancialGoal[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      goals.push({
        id: docSnap.id,
        title: data.title,
        target: data.target,
        current: data.current,
        category: data.category,
        deadline: data.deadline,
      } as FinancialGoal);
    });
    onUpdate(goals);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'goals');
  });

  return unsubscribe;
}

export async function addOrUpdateGoal(userId: string, goal: FinancialGoal) {
  if (!isFirebaseActive()) return;
  const path = `goals/${goal.id}`;
  try {
    const docRef = doc(db, 'goals', goal.id);
    await setDoc(docRef, {
      id: goal.id,
      title: goal.title,
      target: Number(goal.target),
      current: Number(goal.current),
      category: goal.category,
      deadline: goal.deadline,
      userId: userId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGoalFromDb(goalId: string) {
  if (!isFirebaseActive()) return;
  const path = `goals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'goals', goalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 4. Manual Users Sync
export function syncManualUsers(onUpdate: (users: ManualUserAccount[]) => void) {
  if (!isFirebaseActive()) return () => {};

  const q = collection(db, 'manual_users');
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const users: ManualUserAccount[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      users.push({
        id: docSnap.id,
        name: data.name,
        login: data.login,
        password: data.password || '',
        role: data.role || 'leitor',
      } as ManualUserAccount);
    });
    onUpdate(users);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'manual_users');
  });

  return unsubscribe;
}

export async function addOrUpdateManualUser(user: ManualUserAccount) {
  if (!isFirebaseActive()) return;
  const path = `manual_users/${user.id}`;
  try {
    const docRef = doc(db, 'manual_users', user.id);
    await setDoc(docRef, {
      id: user.id,
      name: user.name,
      login: user.login.trim().toLowerCase(),
      password: user.password,
      role: user.role,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteManualUserFromDb(userId: string) {
  if (!isFirebaseActive()) return;
  const path = `manual_users/${userId}`;
  try {
    await deleteDoc(doc(db, 'manual_users', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function findExistingWorkspaceUID(): Promise<string | null> {
  if (!isFirebaseActive()) return null;
  try {
    // 1. Try direct doc fetch by ID google-renato-silvino
    try {
      const ownerDocRef = doc(db, 'manual_users', 'google-renato-silvino');
      const ownerDocSnap = await getDocFromServer(ownerDocRef);
      if (ownerDocSnap.exists()) {
        const data = ownerDocSnap.data();
        if (data && data.password) {
          console.log("Resolved Renato's UID via direct doc fetch:", data.password);
          return data.password;
        }
      }
    } catch (e) {
      console.warn("Direct owner doc ID lookup failed, trying query:", e);
    }

    // 2. Try direct query for Renato's backup document in manual_users
    try {
      const qManualQuery = query(collection(db, 'manual_users'), where('login', '==', 'renato.silvino10@gmail.com'), limit(1));
      const snapManualQuery = await getDocs(qManualQuery);
      if (!snapManualQuery.empty) {
        const data = snapManualQuery.docs[0].data();
        if (data && data.password) {
          console.log("Resolved Renato's UID via query:", data.password);
          return data.password;
        }
      }
    } catch (e) {
      console.warn("Owner query lookup failed:", e);
    }

    // 3. Fallback to categories first
    const qCats = query(collection(db, 'categories'), limit(1));
    const snapCats = await getDocs(qCats);
    if (!snapCats.empty) {
      const data = snapCats.docs[0].data();
      if (data && data.userId) {
        return data.userId;
      }
    }
    // 4. Fallback to transactions
    const qTxs = query(collection(db, 'transactions'), limit(1));
    const snapTxs = await getDocs(qTxs);
    if (!snapTxs.empty) {
      const data = snapTxs.docs[0].data();
      if (data && data.userId) {
        return data.userId;
      }
    }
    // 5. Fallback to manual users
    const qManual = query(collection(db, 'manual_users'), limit(5));
    const snapManual = await getDocs(qManual);
    if (!snapManual.empty) {
      for (const d of snapManual.docs) {
        const data = d.data();
        if (data && data.login === 'renato.silvino10@gmail.com' && data.password) {
          return data.password;
        }
      }
    }
  } catch (error) {
    console.warn("Error searching for existing workspace UID:", error);
  }
  return null;
}

// 8. Module Settings & Feature Flags Sync
export function syncModuleSettings(userId: string, onUpdate: (settings: ModuleSettings) => void) {
  if (!isFirebaseActive()) {
    try {
      const saved = localStorage.getItem(`module_settings_${userId}`) || localStorage.getItem('module_settings_global');
      if (saved) onUpdate({ ...DEFAULT_MODULE_SETTINGS, ...JSON.parse(saved) });
    } catch (e) {
      console.warn("Error reading local module settings:", e);
    }
    return () => {};
  }

  const docRef = doc(db, 'app_settings', 'modules_config');
  const unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      onUpdate({ ...DEFAULT_MODULE_SETTINGS, ...data });
    } else {
      // Check local storage fallback
      try {
        const saved = localStorage.getItem(`module_settings_${userId}`) || localStorage.getItem('module_settings_global');
        if (saved) onUpdate({ ...DEFAULT_MODULE_SETTINGS, ...JSON.parse(saved) });
      } catch (e) {}
    }
  }, (error) => {
    console.warn("Firestore module settings fetch warning, using defaults/localStorage:", error);
    try {
      const saved = localStorage.getItem(`module_settings_${userId}`) || localStorage.getItem('module_settings_global');
      if (saved) onUpdate({ ...DEFAULT_MODULE_SETTINGS, ...JSON.parse(saved) });
    } catch (e) {}
  });

  return unsubscribe;
}

export async function saveModuleSettings(userId: string, settings: ModuleSettings): Promise<void> {
  // Always update localStorage first for instantaneous zero-latency UI reaction
  try {
    localStorage.setItem(`module_settings_${userId}`, JSON.stringify(settings));
    localStorage.setItem('module_settings_global', JSON.stringify(settings));
  } catch (e) {
    console.warn("Error caching module settings locally:", e);
  }

  if (!isFirebaseActive()) return;

  try {
    const docRef = doc(db, 'app_settings', 'modules_config');
    await setDoc(docRef, {
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: userId
    }, { merge: true });
  } catch (error) {
    console.error("Error saving module settings to Firestore:", error);
  }
}
