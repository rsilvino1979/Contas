import React, { useState } from 'react';
import { Category, AppUser, SubCategory, ManualUserAccount, Transaction } from '../types';
import { DEFAULT_CATEGORIES } from '../mockData';
import { formatMoney } from '../utils';
import CommercializationPortal from './CommercializationPortal';
import { 
  Settings as SettingsIcon, 
  Layers, 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  LogIn, 
  LogOut, 
  ShieldCheck, 
  Check, 
  Heart,
  Palette,
  Eye,
  Info,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Mail,
  Lock,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
  FileSpreadsheet,
  Sparkles
} from 'lucide-react';
import { loginWithGoogleReal, logoutUserReal, isFirebaseActive, loginWithEmailAndPasswordReal, signUpWithEmailAndPasswordReal } from '../firebase';
import { exportCompleteDatabaseToExcel } from '../excelExport';
import ThemeProposals from './ThemeProposals';

interface SettingsProps {
  categories: Category[];
  transactions: Transaction[];
  assignees: string[];
  authUser: AppUser | null;
  onAddCategory: (cat: Omit<Category, 'id'>) => void;
  onUpdateCategory: (id: string, updated: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  onAddAssignee: (name: string) => void;
  onUpdateAssignee: (index: number, newName: string) => void;
  onDeleteAssignee: (name: string) => void;
  onUpdateTransaction?: (id: string, updatedFields: Partial<Transaction>) => Promise<void>;
  onAuthChange: (user: AppUser | null) => void;
  authorizedEmails?: string[];
  onAddAuthorizedEmail?: (email: string) => void;
  onRemoveAuthorizedEmail?: (email: string) => void;
  isAuthorized?: boolean;
  isAdmin?: boolean;
  customUsers?: ManualUserAccount[];
  onAddCustomUser?: (user: Omit<ManualUserAccount, 'id'>) => void;
  onUpdateCustomUser?: (id: string, updated: Partial<ManualUserAccount>) => void;
  onDeleteCustomUser?: (id: string) => void;
}

const COLOR_PRESETS = [
  "text-blue-600 bg-blue-50 border-blue-200",
  "text-emerald-600 bg-emerald-50 border-emerald-200",
  "text-amber-600 bg-amber-50 border-amber-200",
  "text-rose-600 bg-rose-50 border-rose-200",
  "text-purple-600 bg-purple-50 border-purple-200",
  "text-indigo-600 bg-indigo-50 border-indigo-200",
  "text-teal-600 bg-teal-50 border-teal-200",
  "text-slate-600 bg-slate-50 border-slate-200",
  "text-orange-600 bg-orange-50 border-orange-200",
  "text-pink-600 bg-pink-50 border-pink-200"
];

export default function Settings({
  categories,
  transactions = [],
  assignees,
  authUser,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddAssignee,
  onUpdateAssignee,
  onDeleteAssignee,
  onUpdateTransaction,
  onAuthChange,
  authorizedEmails = ['renato.silvino10@gmail.com'],
  onAddAuthorizedEmail,
  onRemoveAuthorizedEmail,
  isAuthorized = true,
  isAdmin = true,
  customUsers = [],
  onAddCustomUser,
  onUpdateCustomUser,
  onDeleteCustomUser
}: SettingsProps) {

  // Category view dynamic states
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showThemeProposals, setShowThemeProposals] = useState(false);
  const [newCat, setNewCat] = useState({
    name: '',
    type: 'despesa' as 'receita' | 'despesa',
    limit: 1000,
    color: COLOR_PRESETS[0]
  });
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatFields, setEditingCatFields] = useState<Partial<Category>>({});

  // Diagnostic of deleted categories and displaced transactions
  const missingDefaultCategories = DEFAULT_CATEGORIES.filter(
    defCat => !categories.some(c => c.name.toLowerCase() === defCat.name.toLowerCase())
  );

  // Find transactions in 'Outros' that have subCategories belonging to a missing default category
  const displacedTransactions = (transactions || []).filter(t => {
    if (t.category !== 'Outros' || !t.subCategory) return false;
    // Check if subCategory belongs to any missing default category
    return missingDefaultCategories.some(missingCat => 
      missingCat.subcategories?.some(sub => sub.name.toLowerCase() === t.subCategory?.toLowerCase())
    );
  });

  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const [hasCheckedIntegrity, setHasCheckedIntegrity] = useState(false);
  const [isCheckingIntegrity, setIsCheckingIntegrity] = useState(false);
  const [isIgnored, setIsIgnored] = useState(false);

  const handleCheckIntegrity = () => {
    setIsCheckingIntegrity(true);
    setHasCheckedIntegrity(false);
    setIsIgnored(false);
    setDiagnosticResult(null);
    setTimeout(() => {
      setIsCheckingIntegrity(false);
      setHasCheckedIntegrity(true);
    }, 800);
  };

  const handleRunRepair = async () => {
    if (missingDefaultCategories.length === 0 && displacedTransactions.length === 0) {
      alert("Nenhum desvio detectado! Todas as categorias padrão estão íntegras.");
      return;
    }

    setIsDiagnosing(true);
    setDiagnosticResult(null);

    try {
      let restoredCount = 0;
      let remappedCount = 0;

      // 1. Restore missing categories
      for (const missingCat of missingDefaultCategories) {
        const { id, ...newCatData } = missingCat;
        await onAddCategory(newCatData);
        restoredCount++;
      }

      // 2. Re-map transactions
      if (onUpdateTransaction) {
        for (const tx of displacedTransactions) {
          const originalCat = DEFAULT_CATEGORIES.find(missingCat =>
            missingCat.subcategories?.some(sub => sub.name.toLowerCase() === tx.subCategory?.toLowerCase())
          );
          if (originalCat) {
            await onUpdateTransaction(tx.id, { category: originalCat.name });
            remappedCount++;
          }
        }
      }

      setDiagnosticResult({
        success: true,
        message: `Sucesso! Restauramos ${restoredCount} categoria(s) ausente(s) e remapeamos ${remappedCount} lançamento(s) de volta às suas origens legítimas.`
      });
    } catch (err: any) {
      setDiagnosticResult({
        success: false,
        message: `Ocorreu um erro durante a restauração: ${err.message || err}`
      });
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Assignees dynamic states
  const [newAssigneeName, setNewAssigneeName] = useState('');
  const [editingAssigneeIndex, setEditingAssigneeIndex] = useState<number | null>(null);
  const [editingAssigneeText, setEditingAssigneeText] = useState('');

  // Access control dynamic states
  const [newAuthEmail, setNewAuthEmail] = useState('');

  // Manual users registration states
  const [userFormName, setUserFormName] = useState('');
  const [userFormLogin, setUserFormLogin] = useState('');
  const [userFormPassword, setUserFormPassword] = useState('');
  const [userFormRole, setUserFormRole] = useState<'admin' | 'editor' | 'leitor'>('leitor');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Multi-select for categories
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);
  const [categoryBulkEditField, setCategoryBulkEditField] = useState<'type' | 'color' | 'limit' | null>(null);
  const [bulkCatType, setBulkCatType] = useState<'receita' | 'despesa'>('despesa');
  const [bulkCatColor, setBulkCatColor] = useState(COLOR_PRESETS[0]);
  const [bulkCatLimit, setBulkCatLimit] = useState(0);

  // Multi-select for assignees
  const [selectedAssigneeNames, setSelectedAssigneeNames] = useState<string[]>([]);

  // Sign in trigger
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);

  // Custom Confirmation Dialog state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const askConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmModal(null);
      }
    });
  };

  // Subcategories tree dynamic states
  const [expandedCatIds, setExpandedCatIds] = useState<string[]>([]);
  const [newSubName, setNewSubName] = useState<{ [catId: string]: string }>({});
  const [editingSub, setEditingSub] = useState<{ catId: string; subId: string; name: string } | null>(null);

  const toggleExpandCat = (id: string) => {
    setExpandedCatIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const handleAddSub = (cat: Category) => {
    const subName = (newSubName[cat.id] || '').trim();
    if (!subName) return;

    const subs = cat.subcategories || [];
    if (subs.some(s => s.name.toLowerCase() === subName.toLowerCase())) {
      alert("Esta subcategoria já existe.");
      return;
    }

    const newSubItem: SubCategory = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: subName
    };

    onUpdateCategory(cat.id, {
      subcategories: [...subs, newSubItem]
    });

    setNewSubName(prev => ({ ...prev, [cat.id]: '' }));
  };

  const handleSaveSubEdit = (cat: Category) => {
    if (!editingSub) return;
    const name = editingSub.name.trim();
    if (!name) return;

    const subs = cat.subcategories || [];
    if (subs.some(s => s.id !== editingSub.subId && s.name.toLowerCase() === name.toLowerCase())) {
      alert("Já existe uma subcategoria com este nome.");
      return;
    }

    onUpdateCategory(cat.id, {
      subcategories: subs.map(s => s.id === editingSub.subId ? { ...s, name } : s)
    });

    setEditingSub(null);
  };

  const handleDeleteSub = (cat: Category, subId: string) => {
    askConfirmation(
      "Remover Subcategoria",
      "Deseja realmente remover esta subcategoria?",
      () => {
        const subs = cat.subcategories || [];
        onUpdateCategory(cat.id, {
          subcategories: subs.filter(s => s.id !== subId)
        });
      }
    );
  };

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    try {
      const user = await loginWithGoogleReal();
      onAuthChange(user);
    } catch (e) {
      console.error("Authentication error:", e);
      alert("O login falhou. Por favor, verifique se a janela pop-up não foi bloqueada e tente novamente.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUserReal();
      onAuthChange(null);
    } catch (e) {
      console.error("Signout error:", e);
    }
  };

  // Category addition trigger
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name.trim()) {
      alert("Preencha o nome da categoria.");
      return;
    }
    onAddCategory({
      name: newCat.name.trim(),
      type: newCat.type,
      limit: newCat.type === 'receita' ? 0 : Number(newCat.limit),
      color: newCat.color
    });
    setNewCat({
      name: '',
      type: 'despesa',
      limit: 1000,
      color: COLOR_PRESETS[0]
    });
    setShowAddCategory(false);
  };

  const handleStartEditCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditingCatFields({ ...cat });
  };

  const handleSaveCatEdit = (id: string) => {
    if (!editingCatFields.name?.trim()) {
      alert("O nome da categoria não pode ser vazio.");
      return;
    }
    onUpdateCategory(id, editingCatFields);
    setEditingCatId(null);
  };

  // Assignee controllers
  const handleCreateAssignee = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newAssigneeName.trim();
    if (!cleanName) return;
    if (assignees.includes(cleanName)) {
      alert("Este responsável já está cadastrado.");
      return;
    }
    onAddAssignee(cleanName);
    setNewAssigneeName('');
  };

  const handleStartEditAssignee = (index: number, currentName: string) => {
    setEditingAssigneeIndex(index);
    setEditingAssigneeText(currentName);
  };

  const handleSaveAssignee = (index: number) => {
    const cleanName = editingAssigneeText.trim();
    if (!cleanName) return;
    if (assignees.some((name, idx) => name === cleanName && idx !== index)) {
      alert("Outro responsável já possui este nome.");
      return;
    }
    onUpdateAssignee(index, cleanName);
    setEditingAssigneeIndex(null);
  };

  // Multi-selection category toggles
  const handleToggleSelectCat = (id: string) => {
    setSelectedCatIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAllCats = () => {
    if (selectedCatIds.length === categories.length) {
      setSelectedCatIds([]);
    } else {
      setSelectedCatIds(categories.map(c => c.id));
    }
  };

  const handleBulkDeleteCats = () => {
    if (selectedCatIds.length === 0) return;
    askConfirmation(
      "Excluir Categorias em Lote",
      `Deseja realmente excluir as ${selectedCatIds.length} categorias selecionadas? Lançamentos associados serão preservados como "Outros".`,
      () => {
        selectedCatIds.forEach(id => onDeleteCategory(id));
        setSelectedCatIds([]);
      }
    );
  };

  const handleApplyBulkCategoryEdit = () => {
    if (selectedCatIds.length === 0 || !categoryBulkEditField) return;
    const updates: Partial<Category> = {};
    if (categoryBulkEditField === 'type') {
      updates.type = bulkCatType;
      // if change to receita, reset limit
      if (bulkCatType === 'receita') updates.limit = 0;
    } else if (categoryBulkEditField === 'color') {
      updates.color = bulkCatColor;
    } else if (categoryBulkEditField === 'limit') {
      updates.limit = Number(bulkCatLimit);
    }

    selectedCatIds.forEach(id => {
      onUpdateCategory(id, updates);
    });

    setSelectedCatIds([]);
    setCategoryBulkEditField(null);
    alert(`As ${selectedCatIds.length} categorias foram editadas em lote com sucesso!`);
  };

  // Multi-selection assignee toggles
  const handleToggleSelectAssignee = (name: string) => {
    setSelectedAssigneeNames(prev => 
      prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]
    );
  };

  const handleToggleSelectAllAssignees = () => {
    if (selectedAssigneeNames.length === assignees.length) {
      setSelectedAssigneeNames([]);
    } else {
      setSelectedAssigneeNames([...assignees]);
    }
  };

  const handleBulkDeleteAssignees = () => {
    if (selectedAssigneeNames.length === 0) return;
    askConfirmation(
      "Excluir Responsáveis em Lote",
      `Deseja realmente remover os ${selectedAssigneeNames.length} responsáveis selecionados?`,
      () => {
        selectedAssigneeNames.forEach(name => onDeleteAssignee(name));
        setSelectedAssigneeNames([]);
      }
    );
  };

  return (
    <div className="space-y-8" id="settings-view">
      
      {/* Visual Header */}
      <div className="bg-[#EBE9E0] rounded-[2rem] p-6 text-[#3D3D3D] border border-[#D9D7CE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="bg-[#5A5A40]/15 text-[#5A5A40] font-bold text-xs px-3 py-1 rounded-full border border-[#5A5A40]/25 uppercase tracking-wider">
            Painel Administrativo
          </span>
          <h2 className="text-3xl font-serif font-bold text-[#4A4A35] tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-8 h-8 text-[#5A5A40]" />
            Menu de Configurações
          </h2>
          <p className="text-[#7A786B] max-w-xl text-sm leading-relaxed">
            Customize a estrutura lógica da aplicação. Configure categorias de rendimentos e despesas, gerencie responsáveis pelo orçamento familiar e sincronize sua conta Google.
          </p>
        </div>

        {/* Google Authentication Section in Header */}
        <div className="bg-white/80 p-5 rounded-2xl border border-[#D9D7CE] min-w-80 shadow-2xs flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            {authUser ? (
              <img 
                src={authUser.photoURL} 
                alt="Avatar" 
                className="w-10 h-10 rounded-full border border-[#7A8F7A] shadow-xs" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 bg-[#F2EFE8] flex items-center justify-center rounded-full border border-[#D9D7CE]">
                <ShieldCheck className="w-5 h-5 text-[#8C8A7B]" />
              </div>
            )}
            <div>
              <span className="text-[10px] text-[#8C8A7B] font-bold block uppercase tracking-wider">
                Sincronização & Nuvem
              </span>
              <span className="font-extrabold text-sm block text-slate-800">
                {authUser ? authUser.name : 'Acesso Desconectado'}
              </span>
              <span className="text-[10px] bg-[#7A8F7A]/15 text-[#526352] px-1.5 py-0.5 rounded border border-[#7A8F7A]/20 mt-0.5 inline-block">
                {isFirebaseActive() ? "● Firebase Ativo" : "● Armazenamento Local LocalStorage"}
              </span>
            </div>
          </div>

          <div className="border-t border-[#EBE9E0] pt-2">
            {authUser ? (
              <div className="flex justify-between items-center bg-[#F9F8F4] px-2.5 py-1.5 rounded-lg border border-[#EBE9E0]">
                <span className="text-[11px] text-[#8C8A7B] overflow-hidden truncate max-w-[150px]" title={authUser.email}>
                  {authUser.email}
                </span>
                <button 
                  onClick={handleSignOut}
                  className="text-xs text-[#C1664A] hover:text-rose-800 font-extrabold flex items-center gap-1 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sair
                </button>
              </div>
            ) : (
            <div className="space-y-2">
              <button 
                onClick={handleSignIn}
                disabled={isLoggingIn}
                className="w-full bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-xs disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                {isLoggingIn ? 'Autenticando...' : 'Conectar com Google'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailLogin(!showEmailLogin);
                    setIsSigningUp(false);
                  }}
                  className="text-[10px] text-[#5A5A40] hover:text-[#4A4A33] font-bold hover:underline cursor-pointer"
                >
                  {showEmailLogin ? "Ocultar login por e-mail" : "Ou usar e-mail e senha..."}
                </button>
              </div>

              {showEmailLogin && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!loginEmail.trim() || !loginPassword.trim()) {
                      alert("Por favor, preencha todos os campos.");
                      return;
                    }
                    setIsLoggingIn(true);
                    try {
                      let user;
                      if (isSigningUp) {
                        user = await signUpWithEmailAndPasswordReal(loginEmail, loginPassword);
                        alert("Sua conta foi criada e conectada com sucesso!");
                      } else {
                        user = await loginWithEmailAndPasswordReal(loginEmail, loginPassword);
                      }
                      onAuthChange(user);
                      setLoginEmail('');
                      setLoginPassword('');
                      setShowEmailLogin(false);
                    } catch (err: any) {
                      console.error("Erro na autenticação:", err);
                      let msg = err?.message || String(err);
                      if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password") || msg.includes("auth/user-not-found")) {
                        msg = "E-mail ou senha incorretos.";
                      } else if (msg.includes("auth/weak-password")) {
                        msg = "A senha deve ter pelo menos 6 caracteres.";
                      } else if (msg.includes("auth/email-already-in-use")) {
                        msg = "Este e-mail já está sendo usado por outra conta.";
                      } else if (msg.includes("auth/invalid-email")) {
                        msg = "O formato do e-mail é inválido.";
                      }
                      alert("Erro na autenticação: " + msg);
                    } finally {
                      setIsLoggingIn(false);
                    }
                  }}
                  className="bg-[#F9F8F4] p-3 rounded-xl border border-[#D9D7CE] space-y-2.5 shadow-3xs animate-fadeIn text-left mt-2"
                >
                  <div className="text-center font-bold text-[9px] text-[#5A5A40] uppercase tracking-wider mb-1">
                    {isSigningUp ? "Criar Nova Conta" : "Fazer Login"}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-bold text-[#8C8A7B] uppercase block">E-mail</label>
                    <input
                      type="email"
                      required
                      placeholder="email@exemplo.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1 px-2 text-[11px] font-semibold outline-none focus:border-[#5A5A40]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-bold text-[#8C8A7B] uppercase block">Senha</label>
                    <input
                      type="password"
                      required
                      placeholder="Senha"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1 px-2 text-[11px] font-semibold outline-none focus:border-[#5A5A40]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3 shrink-0" />
                    <span>{isLoggingIn ? "Processando..." : (isSigningUp ? "Cadastrar" : "Conectar")}</span>
                  </button>

                  <div className="text-center pt-1 border-t border-[#D9D7CE]/40">
                    <button
                      type="button"
                      onClick={() => setIsSigningUp(!isSigningUp)}
                      className="text-[8px] text-indigo-700 font-extrabold hover:underline"
                    >
                      {isSigningUp ? "Já tem conta? Entrar" : "Criar nova conta?"}
                    </button>
                  </div>
                </form>
              )}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Backup Geral em Planilha Excel */}
      <div className="bg-white rounded-[1.75rem] p-6 border border-[#EBE9E0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200 shrink-0 shadow-3xs">
            <FileSpreadsheet className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-serif font-bold text-[#4A4A35]">
                Backup Completo da Base em Planilha Excel
              </h3>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full uppercase border border-emerald-200">
                .XLSX Formatado
              </span>
            </div>
            <p className="text-xs text-[#8C8A7B] max-w-xl mt-1 leading-relaxed">
              Exporte todo o histórico cadastrado de lançamentos ({transactions.length} registros), categorias e limites orçamentários em uma planilha Excel formatada com colunas ajustadas e totais consolidados.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => exportCompleteDatabaseToExcel(transactions, categories, authUser?.name || 'Casal')}
          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs shrink-0 cursor-pointer text-xs"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
          <span>Baixar Backup Completo (.xlsx)</span>
        </button>
      </div>

      {/* Seção Opcional: Propostas de Tema & Estilos Visuais */}
      <div className="bg-white rounded-[1.75rem] p-6 border border-[#EBE9E0] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#4A4A35] flex items-center gap-2">
                Personalização Visual & Paletas de Cor
                <span className="text-[9px] bg-[#F2EFE8] text-[#5A5A40] font-bold px-2 py-0.5 rounded border border-[#D9D7CE]">Design</span>
              </h3>
              <p className="text-[11px] text-[#8C8A7B]">Visualize e experimente propostas visuais alternativas para a plataforma.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowThemeProposals(!showThemeProposals)}
            className="text-xs font-bold text-[#5A5A40] hover:text-[#4A4A33] px-3.5 py-1.5 bg-[#F2EFE8] hover:bg-[#EBE9E0] rounded-xl border border-[#D9D7CE] transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            {showThemeProposals ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            {showThemeProposals ? 'Ocultar Propostas de Tema' : 'Abrir Propostas de Tema'}
          </button>
        </div>

        {showThemeProposals && (
          <div className="mt-6 pt-6 border-t border-[#EBE9E0]">
            <ThemeProposals />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Section 1: Categories configuration (Col 7) */}
        <div id="cfg-categories" className="lg:col-span-8 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#5A5A40]" />
                1. Categorias de Fluxo de Caixa
              </h3>
              <p className="text-xs text-[#8C8A7B]">Atribua tipos (receita ou despesa) e estipule tetos mensais de investimento.</p>
            </div>

            <button
              onClick={() => setShowAddCategory(!showAddCategory)}
              className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold text-xs py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all shadow-2xs self-start"
            >
              <Plus className="w-4 h-4" />
              Nova Categoria
            </button>
          </div>

          {/* DIAGNOSTIC AND RECOVERY PANEL */}
          <div className="mb-6 bg-[#FAF9F5] border border-[#EBE9E0] rounded-2xl p-5 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className={`w-4 h-4 ${hasCheckedIntegrity && !isIgnored && missingDefaultCategories.length > 0 ? 'text-amber-600' : 'text-[#8C8A7B]'}`} />
                <h4 className="font-bold text-[#4A4A35]">Diagnóstico de Integridade de Categorias</h4>
              </div>
              {hasCheckedIntegrity && (
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${isIgnored ? 'bg-slate-100 text-slate-800' : missingDefaultCategories.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                  {isIgnored ? 'Indicadores Ocultos' : missingDefaultCategories.length > 0 ? 'Exclusões Detectadas' : 'Banco íntegro'}
                </span>
              )}
            </div>

            {/* State 1: Loading test */}
            {isCheckingIntegrity && (
              <div className="py-4 flex flex-col items-center justify-center gap-2 text-center animate-pulse">
                <RefreshCw className="w-5 h-5 text-[#5A5A40] animate-spin" />
                <p className="text-[#6D6B5E] font-medium font-mono text-[11px]">Varrendo tabelas de categorias e histórico de lançamentos...</p>
              </div>
            )}

            {/* State 2: Not checked yet */}
            {!hasCheckedIntegrity && !isCheckingIntegrity && (
              <div className="space-y-3">
                <p className="text-[#6D6B5E] leading-relaxed">
                  Verifique a integridade da estrutura das suas categorias financeiras. Esta ferramenta identifica se alguma pasta padrão foi excluída e auxilia no remapeamento automático dos lançamentos temporariamente desalocados.
                </p>
                <button
                  type="button"
                  onClick={handleCheckIntegrity}
                  className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-3xs text-[11px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Checar Integridade do Banco
                </button>
              </div>
            )}

            {/* State 3: Checked */}
            {hasCheckedIntegrity && !isCheckingIntegrity && (
              <>
                {isIgnored ? (
                  <div className="space-y-3">
                    <p className="text-slate-600 font-medium">
                      As anomalias detectadas foram ignoradas temporariamente por escolha do usuário. O histórico financeiro permanece intacto.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCheckIntegrity}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-1.5 px-3 rounded-lg text-[10px] cursor-pointer transition-colors"
                      >
                        Refazer Nova Análise
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsIgnored(false)}
                        className="text-[#C1664A] hover:underline font-bold text-[10px] px-2 py-1"
                      >
                        Reexibir Alertas de Integridade
                      </button>
                    </div>
                  </div>
                ) : missingDefaultCategories.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-[#6D6B5E] leading-relaxed">
                      Sinal de atenção! Identificamos que <strong>{missingDefaultCategories.length} categoria(s) padrão</strong> foram apagadas do seu banco de dados. 
                      Devido a isso, <strong>{displacedTransactions.length} lançamento(s)</strong> originalmente gravados nelas foram realocados provisoriamente sob a categoria <strong>"Outros"</strong>.
                    </p>

                    {/* Simulated Audit Log Area */}
                    <div className="bg-[#FAF9F5] border border-[#EBE9E0] rounded-xl p-3 max-h-40 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5 text-slate-700">
                      <div className="text-slate-400 border-b border-[#EBE9E0] pb-1 mb-1 flex justify-between font-sans">
                        <span>REGISTROS DO LOG</span>
                        <span>ANOMALIA</span>
                      </div>
                      {missingDefaultCategories.map(cat => (
                        <div key={cat.id} className="flex justify-between items-start gap-4">
                          <span className="text-[#C1664A] font-bold">● [Exclusão] Categoria padrão '{cat.name}' removida</span>
                          <span className="text-slate-400 text-right shrink-0">Pendente de Restauro</span>
                        </div>
                      ))}
                      {displacedTransactions.map(tx => (
                        <div key={tx.id} className="flex justify-between items-start gap-4 text-[10px] text-slate-500 pl-3">
                          <span>↳ Lançamento: "{tx.description}" movido para 'Outros' (Subcat: {tx.subCategory})</span>
                          <span className="text-slate-400 text-right shrink-0">{tx.month} {tx.year || 2026}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        disabled={isDiagnosing}
                        onClick={handleRunRepair}
                        className="bg-[#C1664A] hover:bg-[#A9553B] text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2 transition-all shadow-2xs disabled:opacity-50 text-[11px] cursor-pointer"
                      >
                        {isDiagnosing ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Restaurando Dados...
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            Restaurar Categoria(s) e Corrigir Lançamentos
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsIgnored(true)}
                        className="bg-white hover:bg-slate-50 text-[#8C8A7B] border border-[#D9D7CE] font-bold py-2 px-3 rounded-xl transition-all text-[11px] cursor-pointer"
                      >
                        Ignorar Anomalias Encontradas
                      </button>

                      <button
                        type="button"
                        onClick={handleCheckIntegrity}
                        className="text-slate-500 hover:text-slate-800 text-[11px] font-medium"
                      >
                        Checar Novamente
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-emerald-700 font-medium">
                      ✓ Excelente! Todas as categorias fundamentais estão ativas e sincronizadas no banco de dados. Nenhum desvio ou perda de lançamento foi detectado.
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={handleCheckIntegrity}
                        className="bg-slate-100 hover:bg-slate-200 text-[#4A4A35] font-bold py-1.5 px-3 rounded-lg text-[10px] cursor-pointer transition-colors border border-[#D9D7CE]"
                      >
                        Refazer Nova Verificação
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {diagnosticResult && (
              <div className={`mt-4 p-3.5 rounded-xl border font-semibold text-[11px] flex items-center gap-2 animate-fadeIn ${
                diagnosticResult.success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {diagnosticResult.success ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-rose-600" />}
                <div>{diagnosticResult.message}</div>
              </div>
            )}
          </div>

          {/* Form Create Category */}
          {showAddCategory && (
            <form onSubmit={handleCreateCategory} className="bg-[#F9F8F4] p-5 rounded-2xl border border-[#D9D7CE] text-xs space-y-4 mb-6 relative animate-fadeIn">
              <button 
                type="button" 
                onClick={() => setShowAddCategory(false)} 
                className="absolute right-3 top-3 p-1.5 text-[#8C8A7B] hover:text-slate-800 bg-white border border-[#D9D7CE] rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <h4 className="font-serif font-bold text-[#4A4A35] uppercase flex items-center gap-1 text-sm">
                📌 Cadastrar Nova Categoria
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-1">Nome da Categoria</label>
                  <input 
                    type="text" 
                    placeholder="Ex. Supermercado, Carro, Viagens"
                    value={newCat.name}
                    onChange={(e) => setNewCat(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-1">Tipo de Lançamento</label>
                  <select 
                    value={newCat.type}
                    onChange={(e) => setNewCat(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2 py-2 text-xs font-semibold outline-none h-[34px] focus:border-[#5A5A40]"
                  >
                    <option value="despesa">Despesa (Débito)</option>
                    <option value="receita">Receita (Entrada)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-1">Teto Mensal Padrao (R$)</label>
                  <input 
                    type="number" 
                    disabled={newCat.type === 'receita'}
                    placeholder="0"
                    value={newCat.limit}
                    onChange={(e) => setNewCat(prev => ({ ...prev, limit: Number(e.target.value) }))}
                    className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#5A5A40] disabled:bg-[#F2EFE8] disabled:text-[#8C8A7B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-1.5">Esquema Visual de Cor (Badge)</label>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_PRESETS.map(colorClass => {
                    const sampleTxt = colorClass.split(" ")[0];
                    const bgClass = colorClass.split(" ")[1];
                    const isSelected = newCat.color === colorClass;
                    return (
                      <button
                        type="button"
                        key={colorClass}
                        onClick={() => setNewCat(prev => ({ ...prev, color: colorClass }))}
                        className={`py-1.5 rounded-lg border text-center ${colorClass} font-bold hover:scale-102 transition-all flex items-center justify-center gap-1 ${
                          isSelected ? 'ring-2 ring-slate-800 border-transparent shadow-xs' : 'opacity-80'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        Cor
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button 
                  type="button" 
                  onClick={() => setShowAddCategory(false)} 
                  className="border border-[#D9D7CE] px-4 py-1.5 bg-white text-slate-700 font-bold rounded-lg"
                >
                  Fechar
                </button>
                <button 
                  type="submit" 
                  className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold px-4 py-1.5 rounded-lg shadow-xs"
                >
                  Salvar Categoria
                </button>
              </div>
            </form>
          )}

          {/* Bulk editing controller for Categories */}
          {selectedCatIds.length > 0 && (
            <div className="bg-[#7A8F7A]/10 border border-[#7A8F7A]/20 p-4 rounded-xl flex flex-col md:flex-row items-center gap-4 text-xs mb-4">
              <span className="font-bold text-[#4A4A35]">
                {selectedCatIds.length} categorias selecionadas. Ações em Lote:
              </span>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={handleBulkDeleteCats}
                  className="bg-[#C1664A] hover:bg-rose-800 text-white font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remover
                </button>
                <select
                  value={categoryBulkEditField || ''}
                  onChange={(e) => setCategoryBulkEditField(e.target.value ? (e.target.value as any) : null)}
                  className="bg-white border border-[#D9D7CE] px-2.5 py-1.5 rounded-lg text-slate-800 font-bold"
                >
                  <option value="">-- Alterar Propriedade --</option>
                  <option value="type">Tipo (Receita/Despesa)</option>
                  <option value="color">Visual de Cor</option>
                  <option value="limit">Teto Mensal de Gastos</option>
                </select>

                {categoryBulkEditField === 'type' && (
                  <div className="flex items-center gap-1.5">
                    <select 
                      value={bulkCatType}
                      onChange={(e) => setBulkCatType(e.target.value as any)}
                      className="bg-white border border-[#D9D7CE] px-2 py-1 rounded-lg"
                    >
                      <option value="despesa">Despesa (Débito)</option>
                      <option value="receita">Receita (Entrada)</option>
                    </select>
                    <button onClick={handleApplyBulkCategoryEdit} className="bg-[#5A5A40] text-white px-2 py-1 rounded-lg font-bold">Aplicar</button>
                  </div>
                )}

                {categoryBulkEditField === 'color' && (
                  <div className="flex items-center gap-1.5">
                    <select 
                      value={bulkCatColor}
                      onChange={(e) => setBulkCatColor(e.target.value)}
                      className="bg-white border border-[#D9D7CE] px-2 py-1 rounded-lg font-bold"
                    >
                      {COLOR_PRESETS.map((color, idx) => (
                        <option key={color} value={color}>Preset {idx + 1}</option>
                      ))}
                    </select>
                    <button onClick={handleApplyBulkCategoryEdit} className="bg-[#5A5A40] text-white px-2 py-1 rounded-lg font-bold">Aplicar</button>
                  </div>
                )}

                {categoryBulkEditField === 'limit' && (
                  <div className="flex items-center gap-1.5">
                    <input 
                      type="number" 
                      placeholder="Valor"
                      className="border border-[#D9D7CE] rounded-lg px-2 py-1 w-20 text-right font-bold bg-white"
                      value={bulkCatLimit}
                      onChange={(e) => setBulkCatLimit(Number(e.target.value))}
                    />
                    <button onClick={handleApplyBulkCategoryEdit} className="bg-[#5A5A40] text-white px-2 py-1 rounded-lg font-bold">Aplicar</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main categories tables with multi selection, edit and delete options */}
          <div className="border border-[#EBE9E0] rounded-2xl overflow-hidden mt-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#EBE9E0]/45 text-[#5A5A40] py-3 px-4 font-bold border-b border-[#EBE9E0]">
                    <th className="py-3 px-4 text-center w-12">
                      <input 
                        type="checkbox"
                        checked={selectedCatIds.length === categories.length && categories.length > 0}
                        onChange={handleToggleSelectAllCats}
                        className="rounded border-[#D9D7CE] text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4 cursor-pointer align-middle"
                      />
                    </th>
                    <th className="py-3 px-4">Nome da Categoria</th>
                    <th className="py-3 px-4">Tipo</th>
                    <th className="py-3 px-4">Tema Visual (Badge)</th>
                    <th className="py-3 px-4 text-right">Teto de Gastos</th>
                    <th className="py-3 px-4 text-center w-28">Operações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F4EF] font-semibold text-slate-800">
                  {categories.map(cat => {
                    const isEditing = editingCatId === cat.id;
                    const isSelected = selectedCatIds.includes(cat.id);
                    const isExpanded = expandedCatIds.includes(cat.id);

                    return (
                      <React.Fragment key={cat.id}>
                        <tr 
                          className={`transition-colors ${isSelected ? 'bg-[#7A8F7A]/5' : 'hover:bg-[#F9F8F4]'}`}
                        >
                          {/* Checkbox column */}
                          <td className="py-3 px-4 text-center">
                            <input 
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectCat(cat.id)}
                              className="rounded border-[#D9D7CE] text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4 cursor-pointer align-middle"
                            />
                          </td>

                          {/* Name + Tree Toggle */}
                          <td className="py-3 px-4 text-sm">
                            {isEditing ? (
                              <input 
                                type="text"
                                value={editingCatFields.name ?? ''}
                                onChange={(e) => setEditingCatFields(prev => ({ ...prev, name: e.target.value }))}
                                className="bg-white border border-[#D9D7CE] rounded px-2 py-1 text-xs font-semibold w-full"
                              />
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleExpandCat(cat.id)}
                                  className="p-1 hover:bg-[#FAF9F5]/80 active:bg-[#EBE9E0] text-[#5A5A40] rounded transition-all cursor-pointer inline-flex items-center"
                                  title="Expandir/Recolher árvore de subcategorias"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-4 h-4 text-[#5A5A40]" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-[#8C8A7B]" />
                                  )}
                                </button>
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-900 leading-tight">
                                    {cat.name}
                                  </span>
                                  <span className="text-[10px] text-[#8C8A7B] font-medium leading-none mt-0.5">
                                    {cat.subcategories?.length || 0} subcategorias
                                  </span>
                                </div>
                              </div>
                            )}
                          </td>

                          {/* Type */}
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <select
                                value={editingCatFields.type ?? 'despesa'}
                                onChange={(e) => setEditingCatFields(prev => ({ ...prev, type: e.target.value as any }))}
                                className="bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold"
                              >
                                <option value="despesa">Despesa</option>
                                <option value="receita">Receita</option>
                              </select>
                            ) : (
                              <span className={`font-extrabold text-[10px] uppercase px-2 py-0.5 rounded border ${
                                cat.type === 'receita' 
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                  : 'bg-rose-50 text-rose-800 border-rose-200'
                              }`}>
                                {cat.type === 'receita' ? 'Entrada' : 'Saída'}
                              </span>
                            )}
                          </td>

                          {/* Schema color */}
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <select
                                value={editingCatFields.color ?? ''}
                                onChange={(e) => setEditingCatFields(prev => ({ ...prev, color: e.target.value }))}
                                className="bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold w-full"
                              >
                                {COLOR_PRESETS.map((color, idx) => (
                                  <option key={color} value={color}>Preset visual {idx + 1}</option>
                                ))}
                              </select>
                            ) : (
                              <span className={`px-2.5 py-1 rounded-md border font-bold text-[10px] uppercase ${cat.color}`}>
                                Amostra
                              </span>
                            )}
                          </td>

                          {/* Expense limit */}
                          <td className="py-3 px-4 text-right font-mono">
                            {isEditing ? (
                              <input 
                                type="number"
                                disabled={editingCatFields.type === 'receita'}
                                value={editingCatFields.limit ?? 0}
                                onChange={(e) => setEditingCatFields(prev => ({ ...prev, limit: Number(e.target.value) }))}
                                className="w-24 text-right bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold"
                              />
                            ) : (
                              <span className="font-bold">
                                {cat.type === 'receita' ? '-' : formatMoney(cat.limit)}
                              </span>
                            )}
                          </td>

                          {/* Operations on Category */}
                          <td className="py-3 px-4 text-center">
                            {isEditing ? (
                              <div className="flex gap-2 justify-center">
                                <button 
                                  onClick={() => handleSaveCatEdit(cat.id)}
                                  className="text-emerald-700 hover:text-emerald-900 p-1 bg-emerald-50 border border-emerald-200 rounded-lg"
                                  title="Salvar"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => setEditingCatId(null)}
                                  className="text-slate-400 hover:text-slate-600 p-1 bg-slate-50 border border-slate-200 rounded-lg"
                                  title="Cancelar"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex gap-1.5 justify-center">
                                <button 
                                  onClick={() => handleStartEditCat(cat)}
                                  className="text-[#5A5A40] hover:bg-[#F2EFE8] p-1.5 rounded-lg border border-transparent hover:border-[#D9D7CE] transition-all"
                                  title="Editar Categoria"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => {
                                    askConfirmation(
                                      "Remover Categoria",
                                      `Deseja realmente remover a categoria "${cat.name}"?`,
                                      () => {
                                        onDeleteCategory(cat.id);
                                      }
                                    );
                                  }}
                                  className="text-[#C1664A] hover:bg-[#C1664A]/10 p-1.5 rounded-lg border border-transparent hover:border-[#C1664A]/20 transition-all"
                                  title="Deletar Categoria"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>

                        {/* Collapsible Subcategories Tree Branch */}
                        {isExpanded && (
                          <tr className="bg-[#FAF9F5] border-b border-[#EBE9E0]">
                            <td colSpan={6} className="py-4 px-8">
                              <div className="pl-6 border-l-2 border-[#5A5A40]/35 space-y-3.5">
                                <div className="flex items-center gap-2">
                                  {isExpanded ? (
                                    <FolderOpen className="w-4 h-4 text-[#5A5A40]" />
                                  ) : (
                                    <Folder className="w-4 h-4 text-[#8C8A7B]" />
                                  )}
                                  <h5 className="font-serif font-bold text-[#4A4A35] text-xs uppercase tracking-wider">
                                    Árvore de Subcategorias &gt; {cat.name}
                                  </h5>
                                </div>
                                
                                <div className="space-y-2">
                                  {(!cat.subcategories || cat.subcategories.length === 0) ? (
                                    <p className="text-xs text-[#8C8A7B] italic pl-4">Nenhuma subcategoria cadastrada ainda nesta ramificação.</p>
                                  ) : (
                                    <div className="space-y-2 pl-2">
                                      {cat.subcategories.map((sub, index) => {
                                        const isLast = index === (cat.subcategories?.length || 1) - 1;
                                        const isEditingSub = editingSub?.catId === cat.id && editingSub?.subId === sub.id;

                                        return (
                                          <div key={sub.id} className="flex items-center gap-2.5 group text-xs text-slate-700">
                                            <span className="font-mono text-[#8C8A7B] select-none">
                                              {isLast ? '└──' : '├──'}
                                            </span>
                                            
                                            {isEditingSub ? (
                                              <div className="flex items-center gap-1.5 animate-fadeIn">
                                                <input
                                                  type="text"
                                                  value={editingSub.name}
                                                  onChange={(e) => setEditingSub(prev => prev ? { ...prev, name: e.target.value } : null)}
                                                  className="bg-white border border-[#D9D7CE] rounded px-2.5 py-1 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                                                  placeholder="Nome da subcategoria"
                                                  autoFocus
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => handleSaveSubEdit(cat)}
                                                  className="text-emerald-700 hover:text-white hover:bg-emerald-700 font-bold bg-emerald-50 px-2 py-1 border border-emerald-250 rounded-lg transition-all"
                                                >
                                                  Confirmar
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => setEditingSub(null)}
                                                  className="text-slate-500 hover:bg-slate-100 bg-white px-2 py-1 border border-[#D9D7CE] rounded-lg transition-all"
                                                >
                                                  Cancelar
                                                </button>
                                              </div>
                                            ) : (
                                              <div className="flex items-center gap-3">
                                                <span className="font-bold text-slate-800 bg-white border border-[#EBE9E0]/80 px-2.5 py-1 rounded-lg shadow-3xs hover:border-[#D9D7CE] transition-all">
                                                  {sub.name}
                                                </span>
                                                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-all">
                                                  <button
                                                    type="button"
                                                    onClick={() => setEditingSub({ catId: cat.id, subId: sub.id, name: sub.name })}
                                                    className="p-1 hover:bg-[#EBE9E0] text-[#5A5A40] rounded border border-transparent hover:border-[#D9D7CE] transition-all cursor-pointer"
                                                    title="Editar subcategoria"
                                                  >
                                                    <Edit2 className="w-3 h-3" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => handleDeleteSub(cat, sub.id)}
                                                    className="p-1 hover:bg-[#C1664A]/10 text-[#C1664A] rounded border border-transparent hover:border-[#C1664A]/25 transition-all cursor-pointer"
                                                    title="Excluir subcategoria"
                                                  >
                                                    <Trash2 className="w-3 h-3" />
                                                  </button>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>

                                {/* Form Add Subcategory inside Tree */}
                                <div className="flex items-center gap-2 pl-2">
                                  <span className="font-mono text-[#8C8A7B] select-none">└──</span>
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      placeholder="+ Adicionar subcategoria..."
                                      value={newSubName[cat.id] || ''}
                                      onChange={(e) => setNewSubName(prev => ({ ...prev, [cat.id]: e.target.value }))}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleAddSub(cat);
                                        }
                                      }}
                                      className="bg-white border border-[#D9D7CE] rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#5A5A40] w-52 placeholder-[#8C8A7B]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleAddSub(cat)}
                                      className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-2xs cursor-pointer"
                                    >
                                      Adicionar
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 2: Dynamic Assignees configuration (Col 5) */}
        <div id="cfg-assignees" className="lg:col-span-4 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col">
          <div className="mb-6">
            <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#5A5A40]" />
              2. Responsáveis / Donos
            </h3>
            <p className="text-xs text-[#8C8A7B]">Adicione cônjuges, filhos ou rateios compartilhados.</p>
          </div>

          <form onSubmit={handleCreateAssignee} className="flex gap-2 mb-4">
            <input 
              type="text"
              placeholder="Ex. Tio, Filho, Sogra..."
              value={newAssigneeName}
              onChange={(e) => setNewAssigneeName(e.target.value)}
              className="flex-grow bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40]"
            />
            <button 
              type="submit"
              className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs px-3 rounded-lg flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar
            </button>
          </form>

          {selectedAssigneeNames.length > 0 && (
            <div className="bg-[#7A8F7A]/10 border border-[#7A8F7A]/20 p-2.5 rounded-xl flex items-center justify-between text-[11px] mb-3 leading-none">
              <span className="font-bold text-[#4A4A35]">{selectedAssigneeNames.length} selecionados</span>
              <button 
                onClick={handleBulkDeleteAssignees}
                className="bg-[#C1664A] hover:bg-rose-800 text-white font-bold py-1 px-2.5 rounded flex items-center gap-1 shadow-2xs text-[10px]"
              >
                <Trash2 className="w-3 h-3" />
                Excluir
              </button>
            </div>
          )}

          {/* List are shown in a clean table/list with checkboxes */}
          <div className="border border-[#EBE9E0] rounded-xl overflow-hidden text-xs flex-grow">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EBE9E0]/45 text-[#5A5A40] py-2 px-3 font-bold border-b border-[#EBE9E0]">
                  <th className="py-2.5 px-3 text-center w-10">
                    <input 
                      type="checkbox"
                      checked={selectedAssigneeNames.length === assignees.length && assignees.length > 0}
                      onChange={handleToggleSelectAllAssignees}
                      className="rounded border-[#D9D7CE] text-[#5A5A40] w-3.5 h-3.5 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-3">Nome do Integrante</th>
                  <th className="py-2.5 px-3 text-center w-24">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F4EF] font-semibold text-slate-800">
                {assignees.map((name, i) => {
                  const isEditing = editingAssigneeIndex === i;
                  const isSelected = selectedAssigneeNames.includes(name);

                  return (
                    <tr 
                      key={name}
                      className={`transition-colors ${isSelected ? 'bg-[#7A8F7A]/5' : 'hover:bg-[#F9F8F4]'}`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        <input 
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectAssignee(name)}
                          className="rounded border-[#D9D7CE] text-[#5A5A40] w-3.5 h-3.5 cursor-pointer"
                        />
                      </td>

                      <td className="py-2.5 px-3 select-all">
                        {isEditing ? (
                          <input 
                            type="text"
                            value={editingAssigneeText}
                            onChange={(e) => setEditingAssigneeText(e.target.value)}
                            className="bg-white border border-[#D9D7CE] rounded px-1.5 py-0.5 text-xs font-semibold w-full"
                          />
                        ) : (
                          <span className="text-slate-900 font-bold">{name}</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        {isEditing ? (
                          <div className="flex gap-1 justify-center">
                            <button 
                              onClick={() => handleSaveAssignee(i)}
                              className="text-emerald-750 font-bold hover:text-emerald-900 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-150"
                            >
                              Conf.
                            </button>
                            <button 
                              onClick={() => setEditingAssigneeIndex(null)}
                              className="text-slate-400 font-bold hover:text-slate-600 bg-[#F5F4EF] px-1 py-0.5 rounded border"
                            >
                              X
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-1 justify-center">
                            <button 
                              onClick={() => handleStartEditAssignee(i, name)}
                              className="p-1 hover:bg-[#F2EFE8] text-[#5A5A40] rounded border border-transparent hover:border-[#D9D7CE]"
                              title="Editar"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => {
                                askConfirmation(
                                  "Excluir Responsável",
                                  `Deseja realmente excluir "${name}"?`,
                                  () => {
                                    onDeleteAssignee(name);
                                  }
                                );
                              }}
                              className="p-1 hover:bg-rose-50 text-[#C1664A] rounded border border-transparent hover:border-rose-200"
                              title="Deletar"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#EBE9E0]/50 bg-[#F9F8F4] p-3 rounded-xl border border-[#D9D7CE]/30 flex items-start gap-1.5">
            <Info className="w-4 h-4 text-[#7A8F7A] shrink-0 mt-0.5" />
            <span className="text-[10px] text-[#8C8A7B] leading-relaxed">
              Dica: Despesas geradas com um responsável podem ser rastreadas individualmente para verificar o saldo individual e evitar conflitos.
            </span>
          </div>
        </div>

        {/* Section 3: Google Account Whitelist Access Management */}
        <div id="cfg-permissions" className="lg:col-span-12 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col mt-6">
          <div className="mb-6">
            <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#5A5A40]" />
              3. Controle de Acessos Autorizados (Usuários Google)
            </h3>
            <p className="text-xs text-[#8C8A7B]">Adicione e gerencie os e-mails das contas Google autorizadas a visualizar e editar os dados do aplicativo.</p>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (onAddAuthorizedEmail && newAuthEmail) {
              onAddAuthorizedEmail(newAuthEmail);
              setNewAuthEmail('');
            }
          }} className="flex gap-2 mb-4 max-w-md">
            <input 
              type="email"
              placeholder="Exemplo: amigo@gmail.com"
              value={newAuthEmail}
              onChange={(e) => setNewAuthEmail(e.target.value)}
              className="flex-grow bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40]"
              disabled={!isAuthorized}
            />
            <button 
              type="submit"
              className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs px-4 rounded-lg flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
              disabled={!isAuthorized}
            >
              <Plus className="w-3.5 h-3.5" />
              Autorizar
            </button>
          </form>

          <div className="max-w-2xl bg-[#F9F8F4] rounded-[1.5rem] border border-[#EBE9E0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EBE9E0] bg-[#F2EFE8]/40">
                    <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider">E-mail Convidado / Autorizado</th>
                    <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Papel</th>
                    <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE9E0]/50 text-xs font-semibold">
                  {authorizedEmails.map((email) => {
                    const isOwner = authUser?.email 
                      ? email.toLowerCase() === authUser.email.toLowerCase() 
                      : email.toLowerCase() === 'renato.silvino10@gmail.com';
                    return (
                      <tr key={email} className="hover:bg-amber-50/20">
                        <td className="py-3 px-3 font-medium text-slate-800">{email}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 text-[9px] rounded font-extrabold ${isOwner ? 'bg-[#7A8F7A]/20 text-[#526352] border border-[#7A8F7A]/30' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}>
                            {isOwner ? 'Proprietário' : 'Visualizador / Editor'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {!isOwner ? (
                            <button
                              type="button"
                              onClick={() => {
                                askConfirmation(
                                  "Revogar Acesso",
                                  `Deseja realmente remover o e-mail "${email}" da lista de acessos autorizados?`,
                                  () => {
                                    if (onRemoveAuthorizedEmail) {
                                      onRemoveAuthorizedEmail(email);
                                    }
                                  }
                                );
                              }}
                              className="text-[#C1664A] hover:text-rose-800 bg-rose-50 hover:bg-rose-150 p-1.5 rounded font-extrabold text-[10px] cursor-pointer"
                              disabled={!isAuthorized}
                            >
                              Revogar Acesso
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[10px]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 4: Cadastro Manual de Usuários e Permissões */}
        <div id="cfg-manual-users" className="lg:col-span-12 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col mt-6">
          <div className="mb-6">
            <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#5A5A40]" />
              4. Cadastro Manual de Usuários e Permissões
            </h3>
            <p className="text-xs text-[#8C8A7B]">Cadastre manualmente usuários com login, senha e níveis de acesso discretos (Administrador, Editor ou Leitor) sem necessidade de conta Google.</p>
          </div>

          {!isAdmin ? (
            <div className="p-4 bg-amber-50/60 rounded-[1rem] border border-amber-200/50 flex items-start gap-3 text-xs text-[#7A6030]">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Acesso Restrito</span>
                Apenas usuários com permissão de administrador podem gerenciar o cadastro manual de acessos e permissões.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Form Column */}
              <div className="col-span-12 md:col-span-5 bg-[#F9F8F4] p-5 rounded-[1.5rem] border border-[#EBE9E0]">
                <h4 className="text-xs font-black text-[#5A5A40] uppercase tracking-wider mb-4">
                  {editingUserId ? 'Editar Usuário' : 'Novo Usuário Manual'}
                </h4>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!userFormName.trim() || !userFormLogin.trim() || !userFormPassword.trim()) {
                    alert("Por favor, preencha todos os campos do formulário.");
                    return;
                  }
                  
                  // Check duplicate login, ignoring the currently edited user
                  const isDuplicate = customUsers.some(
                    u => u.login.trim().toLowerCase() === userFormLogin.trim().toLowerCase() && u.id !== editingUserId
                  );
                  if (isDuplicate) {
                    alert("Este login/e-mail já está cadastrado.");
                    return;
                  }

                  if (editingUserId) {
                    if (onUpdateCustomUser) {
                      onUpdateCustomUser(editingUserId, {
                        name: userFormName.trim(),
                        login: userFormLogin.trim().toLowerCase(),
                        password: userFormPassword.trim(),
                        role: userFormRole
                      });
                    }
                    alert("Dados do usuário atualizados com sucesso!");
                  } else {
                    if (onAddCustomUser) {
                      onAddCustomUser({
                        name: userFormName.trim(),
                        login: userFormLogin.trim().toLowerCase(),
                        password: userFormPassword.trim(),
                        role: userFormRole
                      });
                    }
                    alert("Usuário registrado com sucesso!");
                  }
                  
                  // Clean up form
                  setUserFormName('');
                  setUserFormLogin('');
                  setUserFormPassword('');
                  setUserFormRole('leitor');
                  setEditingUserId(null);
                }} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider mb-1">Nome Completo</label>
                    <input 
                      type="text"
                      placeholder="Ex: Maria Souza"
                      value={userFormName}
                      onChange={(e) => setUserFormName(e.target.value)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider mb-1">Login / E-mail</label>
                    <input 
                      type="text"
                      placeholder="Ex: maria.souza (ou e-mail)"
                      value={userFormLogin}
                      onChange={(e) => setUserFormLogin(e.target.value)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider mb-1">Senha de Acesso</label>
                    <input 
                      type="text"
                      placeholder="Crie uma senha de acesso"
                      value={userFormPassword}
                      onChange={(e) => setUserFormPassword(e.target.value)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider mb-1">Permissão / Nível de Acesso</label>
                    <select
                      value={userFormRole}
                      onChange={(e) => setUserFormRole(e.target.value as any)}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#5A5A40] cursor-pointer"
                    >
                      <option value="leitor">Leitor (Apenas visualizar dados)</option>
                      <option value="editor">Editor (Lançar receitas, despesas e metas)</option>
                      <option value="admin">Administrador (Total + Gestão de Configurações)</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button 
                      type="submit"
                      className="flex-grow bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {editingUserId ? 'Salvar Edições' : 'Cadastrar Usuário'}
                    </button>
                    {editingUserId && (
                      <button 
                        type="button"
                        onClick={() => {
                          setUserFormName('');
                          setUserFormLogin('');
                          setUserFormPassword('');
                          setUserFormRole('leitor');
                          setEditingUserId(null);
                        }}
                        className="bg-white border border-[#D9D7CE] hover:bg-[#F2EFE8] text-slate-700 font-extrabold text-xs py-2 px-3 rounded-lg flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Table Column */}
              <div className="col-span-12 md:col-span-7 space-y-4">
                <div className="bg-[#F9F8F4] p-3 rounded-xl border border-[#D9D7CE]/30 flex items-start gap-1.5 mb-2">
                  <Info className="w-4 h-4 text-[#7A8F7A] shrink-0 mt-0.5" />
                  <span className="text-[10px] text-[#8C8A7B] leading-relaxed">
                    Com os acessos manuais, você não precisa de contas com autenticação Google adicionais. Qualquer usuário cadastrado pode logar inserindo seu Login e Senha na barra lateral do app.
                  </span>
                </div>

                <div className="bg-white rounded-[1.5rem] border border-[#EBE9E0] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EBE9E0] bg-[#F2EFE8]/40">
                          <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider">Acesso</th>
                          <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider">Senha</th>
                          <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Permissão</th>
                          <th className="py-2 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EBE9E0]/50 text-xs font-semibold">
                        {customUsers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-[#8C8A7B] text-[11px] font-normal italic">
                              Nenhum usuário manual cadastrado ainda.
                            </td>
                          </tr>
                        ) : (
                          customUsers.map((user) => {
                            let badgeStyle = '';
                            let badgeText = '';
                            if (user.role === 'admin') {
                              badgeStyle = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                              badgeText = 'Administrador';
                            } else if (user.role === 'editor') {
                              badgeStyle = 'bg-blue-50 text-blue-800 border-blue-200';
                              badgeText = 'Editor';
                            } else {
                              badgeStyle = 'bg-amber-50 text-amber-800 border-amber-200';
                              badgeText = 'Leitor';
                            }

                            return (
                              <tr key={user.id} className="hover:bg-[#F9F8F4]/40">
                                <td className="py-3 px-3">
                                  <div className="font-bold text-slate-800">{user.name}</div>
                                  <div className="text-[10px] font-mono font-normal text-slate-500 leading-none">{user.login}</div>
                                </td>
                                <td className="py-3 px-3 font-mono font-normal text-slate-600">{user.password}</td>
                                <td className="py-3 px-3 text-center">
                                  <span className={`px-2 py-0.5 text-[9px] rounded font-extrabold border ${badgeStyle}`}>
                                    {badgeText}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUserFormName(user.name);
                                        setUserFormLogin(user.login);
                                        setUserFormPassword(user.password || '');
                                        setUserFormRole(user.role);
                                        setEditingUserId(user.id);
                                      }}
                                      className="text-[#5A5A40] hover:bg-[#F2EFE8] p-1.5 rounded cursor-pointer"
                                      title="Editar Usuário"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        askConfirmation(
                                          "Excluir Usuário",
                                          `Tem certeza de que deseja revogar definitivamente o acesso de "${user.name}"? Ele deixará de ter permissão para logar.`,
                                          () => {
                                            if (onDeleteCustomUser) {
                                              onDeleteCustomUser(user.id);
                                            }
                                            if (editingUserId === user.id) {
                                              setUserFormName('');
                                              setUserFormLogin('');
                                              setUserFormPassword('');
                                              setUserFormRole('leitor');
                                              setEditingUserId(null);
                                            }
                                          }
                                        );
                                      }}
                                      className="text-[#C1664A] hover:bg-rose-50 p-1.5 rounded cursor-pointer"
                                      title="Remover Usuário"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Section 5: Portal de Comercialização & Pagamentos Automáticos */}
      <CommercializationPortal isAdmin={isAdmin} />

      {/* Custom Confirmation Modal */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-[2rem] max-w-md w-full border border-[#EBE9E0] shadow-2xl overflow-hidden p-6 relative animate-scaleIn">
            <h4 className="text-base font-serif font-black text-[#4A4A35] mb-2">{confirmModal.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">{confirmModal.message}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-2.5 py-1.5 border border-[#D9D7CE] hover:bg-[#F2EFE8] text-slate-700 rounded-lg text-[11px] font-black transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-2.5 py-1.5 bg-[#C1664A] hover:bg-rose-800 text-white rounded-lg text-[11px] font-black transition-all shadow-xs cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
