import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  Share2, 
  MapPin, 
  Calendar, 
  Clock, 
  ShoppingBag, 
  PlusCircle, 
  Eye, 
  EyeOff,
  X, 
  ShoppingBag as CartIcon, 
  CheckSquare, 
  Square, 
  DollarSign, 
  Store,
  ArrowRight,
  Sparkles,
  History,
  FileText,
  Ban,
  Save,
  FolderOpen,
  ArrowLeft,
  Copy,
  Filter
} from 'lucide-react';
import { ShoppingItem, ShoppingListHistory, AppUser } from '../types';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseActive } from '../firebase';

// Preloaded standard items by user request
const INITIAL_STANDARD_ITEMS = [
  // 1. Mercearia Seca
  { id: 'std-1', name: 'Arroz tipo 1 (pacote 5kg)', category: 'Mercearia Seca' },
  { id: 'std-2', name: 'Feijão carioca (pacote 1kg)', category: 'Mercearia Seca' },
  { id: 'std-3', name: 'Feijão preto (pacote 1kg)', category: 'Mercearia Seca' },
  { id: 'std-4', name: 'Óleo de soja', category: 'Mercearia Seca' },
  { id: 'std-5', name: 'Açúcar refinado', category: 'Mercearia Seca' },
  { id: 'std-6', name: 'Açúcar Demera', category: 'Mercearia Seca' },
  { id: 'std-7', name: 'Sal Rosa', category: 'Mercearia Seca' },
  { id: 'std-8', name: 'Sal refinado', category: 'Mercearia Seca' },
  { id: 'std-9', name: 'Café torrado e moído', category: 'Mercearia Seca' },
  { id: 'std-10', name: 'Farinha de trigo', category: 'Mercearia Seca' },
  { id: 'std-11', name: 'Farinha de Aveia', category: 'Mercearia Seca' },
  { id: 'std-12', name: 'Macarrão espaguete', category: 'Mercearia Seca' },
  { id: 'std-13', name: 'Macarrão parafuso/pira', category: 'Mercearia Seca' },
  { id: 'std-14', name: 'Molho de tomate em sachê', category: 'Mercearia Seca' },
  { id: 'std-15', name: 'Extrato de tomate em lata', category: 'Mercearia Seca' },
  { id: 'std-16', name: 'Achocolatado em pó', category: 'Mercearia Seca' },
  { id: 'std-17', name: 'Biscoito Cocô', category: 'Mercearia Seca' },
  { id: 'std-18', name: 'Biscoito Passatempo', category: 'Mercearia Seca' },
  { id: 'std-19', name: 'Biscoito Polvilho', category: 'Mercearia Seca' },
  { id: 'std-20', name: 'Biscoito doce tipo Maria/Maisena', category: 'Mercearia Seca' },
  { id: 'std-21', name: 'Mucilon', category: 'Mercearia Seca' },
  { id: 'std-22', name: 'Aveia em flocos', category: 'Mercearia Seca' },
  { id: 'std-23', name: 'Gelatina em pó', category: 'Mercearia Seca' },
  { id: 'std-24', name: 'Fermento químico em pó', category: 'Mercearia Seca' },
  { id: 'std-25', name: 'Maionese em pote', category: 'Mercearia Seca' },
  { id: 'std-26', name: 'Ketchup', category: 'Mercearia Seca' },
  { id: 'std-27', name: 'Mostarda', category: 'Mercearia Seca' },
  { id: 'std-28', name: 'Vinagre de Limão', category: 'Mercearia Seca' },
  { id: 'std-29', name: 'Sardinha em lata', category: 'Mercearia Seca' },
  { id: 'std-30', name: 'Atum em lata', category: 'Mercearia Seca' },
  { id: 'std-31', name: 'Milho verde em lata', category: 'Mercearia Seca' },
  { id: 'std-32', name: 'Ervilha em lata', category: 'Mercearia Seca' },
  { id: 'std-33', name: 'Seleta de legumes em lata', category: 'Mercearia Seca' },
  { id: 'std-34', name: 'Creme de avelã', category: 'Mercearia Seca' },
  { id: 'std-35', name: 'Azeite de oliva extra virgem', category: 'Mercearia Seca' },

  // 2. Mercearia Líquida
  { id: 'std-36', name: 'Leite UHT integral (caixa)', category: 'Mercearia Líquida' },
  { id: 'std-37', name: 'Leite UHT desnatado (caixa)', category: 'Mercearia Líquida' },
  { id: 'std-38', name: 'Suco Integral uva (1L)', category: 'Mercearia Líquida' },
  { id: 'std-39', name: 'Suco Integral Laranja (1L)', category: 'Mercearia Líquida' },
  { id: 'std-40', name: 'Refrigerante sabor guaraná (2L)', category: 'Mercearia Líquida' },
  { id: 'std-41', name: 'Refrigerante sabor cola (2L)', category: 'Mercearia Líquida' },
  { id: 'std-42', name: 'Água mineral com gás', category: 'Mercearia Líquida' },

  // 3. Perecíveis e Açougue
  { id: 'std-43', name: 'Coxão mole bovino em bifes', category: 'Perecíveis e Açougue' },
  { id: 'std-44', name: 'Patinho bovino moído', category: 'Perecíveis e Açougue' },
  { id: 'std-45', name: 'Acém bovino em cubos', category: 'Perecíveis e Açougue' },
  { id: 'std-46', name: 'Costela bovina', category: 'Perecíveis e Açougue' },
  { id: 'std-47', name: 'Peito de frango em filé', category: 'Perecíveis e Açougue' },
  { id: 'std-48', name: 'Coxa de frango', category: 'Perecíveis e Açougue' },
  { id: 'std-49', name: 'Sobrecoxa de frango', category: 'Perecíveis e Açougue' },
  { id: 'std-50', name: 'Frango inteiro congelado', category: 'Perecíveis e Açougue' },
  { id: 'std-51', name: 'Coração de frango', category: 'Perecíveis e Açougue' },
  { id: 'std-52', name: 'Pernil suíno em cubos', category: 'Perecíveis e Açougue' },
  { id: 'std-53', name: 'Bisteca suína', category: 'Perecíveis e Açougue' },
  { id: 'std-54', name: 'Linguiça toscana para churrasco', category: 'Perecíveis e Açougue' },
  { id: 'std-55', name: 'Linguiça calabresa defumada', category: 'Perecíveis e Açougue' },
  { id: 'std-56', name: 'Paio', category: 'Perecíveis e Açougue' },
  { id: 'std-57', name: 'Salsicha para cachorro-quente', category: 'Perecíveis e Açougue' },
  { id: 'std-58', name: 'Hambúrguer de carne bovina congelado', category: 'Perecíveis e Açougue' },
  { id: 'std-59', name: 'Hambúrguer de frango congelado', category: 'Perecíveis e Açougue' },
  { id: 'std-60', name: 'Empanado de frango (nuggets)', category: 'Perecíveis e Açougue' },
  { id: 'std-61', name: 'Lasanha congelada sabor bolonhesa', category: 'Perecíveis e Açougue' },
  { id: 'std-62', name: 'Lasanha congelada sabor quatro queijos', category: 'Perecíveis e Açougue' },
  { id: 'std-63', name: 'Pão de queijo congelado', category: 'Perecíveis e Açougue' },
  { id: 'std-64', name: 'Batata palito congelada', category: 'Perecíveis e Açougue' },
  { id: 'std-65', name: 'Presunto cozido fatiado', category: 'Perecíveis e Açougue' },
  { id: 'std-66', name: 'Queijo muçarela fatiado', category: 'Perecíveis e Açougue' },
  { id: 'std-67', name: 'Queijo prato fatiado', category: 'Perecíveis e Açougue' },
  { id: 'std-68', name: 'Peito de peru fatiado', category: 'Perecíveis e Açougue' },
  { id: 'std-69', name: 'Salame fatiado', category: 'Perecíveis e Açougue' },
  { id: 'std-70', name: 'Mortadela fatiada', category: 'Perecíveis e Açougue' },

  // 4. Laticínios e Resfriados
  { id: 'std-71', name: 'Margarina com sal (pote 500g)', category: 'Laticínios e Resfriados' },
  { id: 'std-72', name: 'Manteiga com sal (tablete)', category: 'Laticínios e Resfriados' },
  { id: 'std-73', name: 'Requeijão cremoso em copo', category: 'Laticínios e Resfriados' },
  { id: 'std-74', name: 'Creme de leite em caixinha', category: 'Laticínios e Resfriados' },
  { id: 'std-75', name: 'Leite condensado em caixinha', category: 'Laticínios e Resfriados' },
  { id: 'std-76', name: 'Iogurte bandeja de morango (6 unidades)', category: 'Laticínios e Resfriados' },
  { id: 'std-77', name: 'Iogurte natural integral', category: 'Laticínios e Resfriados' },
  { id: 'std-78', name: 'Iogurte líquido de garrafa (1L)', category: 'Laticínios e Resfriados' },
  { id: 'std-79', name: 'Queijo ralado parmesão (pacote)', category: 'Laticínios e Resfriados' },
  { id: 'std-80', name: 'Queijo minas frescal', category: 'Laticínios e Resfriados' },
  { id: 'std-81', name: 'Creme de Ricota', category: 'Laticínios e Resfriados' },
  { id: 'std-82', name: 'Cream cheese', category: 'Laticínios e Resfriados' },
  { id: 'std-83', name: 'Massa para lasanha fresca', category: 'Laticínios e Resfriados' },
  { id: 'std-84', name: 'Yakult / Leite fermentado', category: 'Laticínios e Resfriados' },
  { id: 'std-85', name: 'Ricota fresca', category: 'Laticínios e Resfriados' },

  // 5. Higiene Pessoal
  { id: 'std-86', name: 'Papel higiênico', category: 'Higiene Pessoal' },
  { id: 'std-87', name: 'Creme dental', category: 'Higiene Pessoal' },
  { id: 'std-88', name: 'Sabonete', category: 'Higiene Pessoal' },
  { id: 'std-89', name: 'Sabonete líquido refil', category: 'Higiene Pessoal' },
  { id: 'std-90', name: 'Shampoo', category: 'Higiene Pessoal' },
  { id: 'std-91', name: 'Condicionador', category: 'Higiene Pessoal' },
  { id: 'std-92', name: 'Desodorante', category: 'Higiene Pessoal' },
  { id: 'std-93', name: 'Absorvente', category: 'Higiene Pessoal' },
  { id: 'std-94', name: 'Fralda', category: 'Higiene Pessoal' },
  { id: 'std-95', name: 'Lenço umedecido', category: 'Higiene Pessoal' },
  { id: 'std-96', name: 'Escova de dentes média', category: 'Higiene Pessoal' },
  { id: 'std-97', name: 'Enxaguante bucal', category: 'Higiene Pessoal' },
  { id: 'std-98', name: 'Fio dental', category: 'Higiene Pessoal' },
  { id: 'std-99', name: 'Creme de barbear', category: 'Higiene Pessoal' },
  { id: 'std-100', name: 'Carga para aparelho de barbear', category: 'Higiene Pessoal' },
  { id: 'std-101', name: 'Cotonetes', category: 'Higiene Pessoal' },
  { id: 'std-102', name: 'Algodão em disco', category: 'Higiene Pessoal' },
  { id: 'std-103', name: 'Hidratante corporal', category: 'Higiene Pessoal' },
  { id: 'std-104', name: 'Protetor solar FPS 30', category: 'Higiene Pessoal' },

  // 6. Limpeza e Lavanderia
  { id: 'std-105', name: 'Sabão em pó para roupas (5kg)', category: 'Limpeza e Lavanderia' },
  { id: 'std-106', name: 'Sabão em pó CHÃO (5kg)', category: 'Limpeza e Lavanderia' },
  { id: 'std-107', name: 'Sabão líquido para roupas (galão 3L)', category: 'Limpeza e Lavanderia' },
  { id: 'std-108', name: 'Amaciante', category: 'Limpeza e Lavanderia' },
  { id: 'std-109', name: 'Amaciante de roupas tradicional (galão 2L)', category: 'Limpeza e Lavanderia' },
  { id: 'std-110', name: 'Detergente', category: 'Limpeza e Lavanderia' },
  { id: 'std-111', name: 'Desinfetante', category: 'Limpeza e Lavanderia' },
  { id: 'std-112', name: 'Veja', category: 'Limpeza e Lavanderia' },
  { id: 'std-113', name: 'Água sanitária (galão 2L)', category: 'Limpeza e Lavanderia' },
  { id: 'std-114', name: 'Álcool líquido 70%', category: 'Limpeza e Lavanderia' },
  { id: 'std-115', name: 'Bombril', category: 'Limpeza e Lavanderia' },
  { id: 'std-116', name: 'Esponja', category: 'Limpeza e Lavanderia' },
  { id: 'std-117', name: 'Saco de lixo doméstico 100 litros', category: 'Limpeza e Lavanderia' },
  { id: 'std-118', name: 'Pano de prato descartável (rolo)', category: 'Limpeza e Lavanderia' },
  { id: 'std-119', name: 'Limpa vidros', category: 'Limpeza e Lavanderia' },
  { id: 'std-120', name: 'Saponáceo cremoso', category: 'Limpeza e Lavanderia' },
  { id: 'std-121', name: 'Lustra móveis', category: 'Limpeza e Lavanderia' },
  { id: 'std-122', name: 'Inseticida aerossol', category: 'Limpeza e Lavanderia' },
  { id: 'std-123', name: 'Sabão em barra', category: 'Limpeza e Lavanderia' },

  // 7. Hortifrúti, Padaria e Utilidades
  { id: 'std-124', name: 'Batata', category: 'Hortifrúti' },
  { id: 'std-125', name: 'Cebola', category: 'Hortifrúti' },
  { id: 'std-126', name: 'Alho', category: 'Hortifrúti' },
  { id: 'std-127', name: 'Ovos brancos', category: 'Hortifrúti' },
  { id: 'std-128', name: 'Pão de forma tradicional', category: 'Padaria' },
  { id: 'std-129', name: 'Pão de forma integral', category: 'Padaria' },
  { id: 'std-130', name: 'Bisnaguinha', category: 'Padaria' },
  { id: 'std-131', name: 'Pão de hambúrguer', category: 'Padaria' },
  { id: 'std-132', name: 'Pão de cachorro-quente', category: 'Padaria' },
  { id: 'std-133', name: 'Torrada salgada', category: 'Padaria' },
  { id: 'std-134', name: 'Guardanapo-P', category: 'Utilidades' },
  { id: 'std-135', name: 'Guardanapo-G', category: 'Utilidades' },
  { id: 'std-136', name: 'Batata palha tradicional', category: 'Padaria' },
  { id: 'std-137', name: 'Papel alumínio (rolo)', category: 'Utilidades' },
  { id: 'std-138', name: 'Papel filme de PVC (rolo)', category: 'Utilidades' },
  { id: 'std-139', name: 'Papel toalha (pacote com 2 rolos)', category: 'Utilidades' },
  { id: 'std-140', name: 'Filtro de papel para café (número 103)', category: 'Utilidades' }
];

const SHOPPING_CATEGORIES = [
  'Mercearia Seca',
  'Mercearia Líquida',
  'Perecíveis e Açougue',
  'Laticínios e Resfriados',
  'Higiene Pessoal',
  'Limpeza e Lavanderia',
  'Hortifrúti',
  'Padaria',
  'Utilidades'
];

// Funções utilitárias seguras para previnir travamento por restrições de iFrame (Sandbox de visualização)
const safeConfirm = (message: string): boolean => {
  try {
    return window.confirm(message);
  } catch (e) {
    console.warn("Chamada confirm() bloqueada pelo iframe. Prosseguindo automaticamente com true.", e);
    return true;
  }
};

const safeAlert = (message: string): void => {
  try {
    window.alert(message);
  } catch (e) {
    console.warn("Chamada alert() bloqueada pelo iframe.", e);
  }
};

const safePrompt = (message: string, defaultValue?: string): string | null => {
  try {
    return window.prompt(message, defaultValue);
  } catch (e) {
    console.warn("Chamada prompt() bloqueada pelo iframe. Usando valor padrão.", e);
    return defaultValue ? `${defaultValue} - Cópia` : "Nova Lista";
  }
};

// Componente especializado para input de preço no mobile e desktop:
// 1) inputMode="decimal" para acionar teclado numérico gigante no mobile
// 2) Ao focar/editar: se valor for 0, limpa para digitação direta sem necessidade de apagar o zero
// 3) Se tiver valor: seleciona tudo no foco para substituição com o primeiro toque
interface PriceInputProps {
  value: number;
  onChange: (val: number) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

function PriceInput({
  value,
  onChange,
  className = '',
  placeholder = '0,00',
  autoFocus = false,
  onKeyDown
}: PriceInputProps) {
  const [text, setText] = useState<string>(() => (value > 0 ? value.toFixed(2).replace('.', ',') : ''));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setText(value > 0 ? value.toFixed(2).replace('.', ',') : '');
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.,]/g, '');
    setText(raw);
    const parsed = parseFloat(raw.replace(',', '.'));
    if (!isNaN(parsed) && parsed >= 0) {
      onChange(parsed);
    } else if (raw === '') {
      onChange(0);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    if (value === 0) {
      setText('');
    } else {
      e.target.select();
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = parseFloat(text.replace(',', '.'));
    if (!isNaN(parsed) && parsed > 0) {
      onChange(parsed);
      setText(parsed.toFixed(2).replace('.', ','));
    } else {
      onChange(0);
      setText('');
    }
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      pattern="[0-9]*[.,]?[0-9]*"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      autoFocus={autoFocus}
      placeholder={placeholder}
      value={isFocused ? text : (value > 0 ? value.toFixed(2).replace('.', ',') : '0,00')}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
      className={className}
    />
  );
}

interface ShoppingListProps {
  authUser?: AppUser | null;
  isAuthorized?: boolean;
}

export default function ShoppingList({ authUser, isAuthorized = true }: ShoppingListProps = {}) {
  const safeIsAuthorized = isAuthorized;

  // Compartilhamento unificado para todo o ambiente/instância autorizada
  const SHARED_DOC_PREFIX = 'shared_workspace';

  const syncUid = useMemo(() => {
    if (!authUser) return '';
    return SHARED_DOC_PREFIX;
  }, [authUser]);

  const assertAuth = () => {
    if (!safeIsAuthorized) {
      safeAlert("Acesso Negado: Você está no modo de leitura apenas (ou desconectado). Faça login com uma conta Google autorizada.");
      return false;
    }
    return true;
  };

  // Tabs: 'prelist' (preparing), 'shopping' (going shopping), or 'history' (completed purchase bills)
  const [subTab, setSubTab] = useState<'prelist' | 'shopping' | 'history'>('prelist');

  // Standard items database state (users can add some custom items to this standard catalog)
  const [standardCatalog, setStandardCatalog] = useState<{ id: string, name: string, category: string }[]>(() => {
    let list = INITIAL_STANDARD_ITEMS;
    const saved = localStorage.getItem('ff_shopping_std_items');
    if (saved) {
      try {
        list = JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing std items', e);
      }
    }
    // Migrate elements of 'Hortifrúti, Padaria e Utilidades' to separate categories
    const HORTIFRUTI_ITEMS = ['Batata', 'Cebola', 'Alho', 'Ovos brancos'];
    const PADARIA_ITEMS = ['Pão de forma tradicional', 'Pão de forma integral', 'Bisnaguinha', 'Pão de hambúrguer', 'Pão de cachorro-quente', 'Torrada salgada', 'Batata palha tradicional'];

    return list.map(item => {
      if (item.category === 'Hortifrúti, Padaria e Utilidades') {
        if (HORTIFRUTI_ITEMS.some(x => item.name.includes(x))) {
          return { ...item, category: 'Hortifrúti' };
        } else if (PADARIA_ITEMS.some(x => item.name.includes(x))) {
          return { ...item, category: 'Padaria' };
        } else {
          return { ...item, category: 'Utilidades' };
        }
      }
      return item;
    });
  });

  // Save standard item catalog update helper
  useEffect(() => {
    localStorage.setItem('ff_shopping_std_items', JSON.stringify(standardCatalog));
  }, [standardCatalog]);

  // Dual environment states to keep Pré-lista and Indo as Compras separate and robust!
  const [preListItems, setPreListItems] = useState<ShoppingItem[]>(() => {
    const saved = localStorage.getItem('ff_pre_list_items');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const [preListName, setPreListName] = useState<string>(() => {
    const saved = localStorage.getItem('ff_pre_list_name');
    return saved !== null ? saved : 'Minha Pré-Lista';
  });

  const [preListDate, setPreListDate] = useState<string>(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('ff_pre_list_date');
    return saved !== null ? saved : today;
  });

  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => {
    const saved = localStorage.getItem('ff_shopping_items');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const [shoppingListName, setShoppingListName] = useState<string>(() => {
    const saved = localStorage.getItem('ff_shopping_list_name');
    return saved !== null ? saved : 'Compra de Hoje';
  });

  const [shoppingLocation, setShoppingLocation] = useState<string>(() => {
    const saved = localStorage.getItem('ff_shopping_location');
    return saved !== null ? saved : 'Supermercado Central';
  });

  const [shoppingDate, setShoppingDate] = useState<string>(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('ff_shopping_date');
    return saved !== null ? saved : today;
  });

  const [shoppingBuyerName, setShoppingBuyerName] = useState<string>(() => {
    const saved = localStorage.getItem('ff_shopping_buyer_name');
    return saved !== null ? saved : '';
  });

  const [showActiveItems, setShowActiveItems] = useState<boolean>(() => {
    const saved = localStorage.getItem('ff_show_active_items');
    return saved !== 'false'; // default to true
  });

  // Active items dynamic accessor wrapper so all helper functions continue to work flawlessly!
  const activeItems = subTab === 'prelist' ? preListItems : shoppingItems;
  const setActiveItems = (newItems: ShoppingItem[] | ((prev: ShoppingItem[]) => ShoppingItem[])) => {
    if (subTab === 'prelist') {
      if (typeof newItems === 'function') {
        setPreListItems(prev => {
          const res = (newItems as any)(prev);
          localStorage.setItem('ff_pre_list_items', JSON.stringify(res));
          return res;
        });
      } else {
        setPreListItems(newItems);
        localStorage.setItem('ff_pre_list_items', JSON.stringify(newItems));
      }
    } else {
      if (typeof newItems === 'function') {
        setShoppingItems(prev => {
          const res = (newItems as any)(prev);
          localStorage.setItem('ff_shopping_items', JSON.stringify(res));
          return res;
        });
      } else {
        setShoppingItems(newItems);
        localStorage.setItem('ff_shopping_items', JSON.stringify(newItems));
      }
    }
  };

  const listName = subTab === 'prelist' ? preListName : shoppingListName;
  const setListName = (val: string) => {
    if (subTab === 'prelist') {
      setPreListName(val);
      localStorage.setItem('ff_pre_list_name', val);
    } else {
      setShoppingListName(val);
      localStorage.setItem('ff_shopping_list_name', val);
    }
  };

  const buyerName = subTab === 'prelist' ? '' : shoppingBuyerName;
  const setBuyerName = (val: string) => {
    if (subTab === 'prelist') {
      // no-op
    } else {
      setShoppingBuyerName(val);
      localStorage.setItem('ff_shopping_buyer_name', val);
    }
  };

  const purchaseLocation = subTab === 'prelist' ? '' : shoppingLocation;
  const setPurchaseLocation = (val: string) => {
    if (subTab === 'prelist') {
      // no-op
    } else {
      setShoppingLocation(val);
      localStorage.setItem('ff_shopping_location', val);
    }
  };

  const creationDate = subTab === 'prelist' ? preListDate : shoppingDate;
  const setCreationDate = (val: string) => {
    if (subTab === 'prelist') {
      setPreListDate(val);
      localStorage.setItem('ff_pre_list_date', val);
    } else {
      setShoppingDate(val);
      localStorage.setItem('ff_shopping_date', val);
    }
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('ff_pre_list_items', JSON.stringify(preListItems));
    localStorage.setItem('ff_pre_list_name', preListName);
    localStorage.setItem('ff_pre_list_date', preListDate);
  }, [preListItems, preListName, preListDate]);

  useEffect(() => {
    localStorage.setItem('ff_shopping_items', JSON.stringify(shoppingItems));
    localStorage.setItem('ff_shopping_list_name', shoppingListName);
    localStorage.setItem('ff_shopping_location', shoppingLocation);
    localStorage.setItem('ff_shopping_date', shoppingDate);
    localStorage.setItem('ff_shopping_buyer_name', shoppingBuyerName);
    localStorage.setItem('ff_show_active_items', String(showActiveItems));
  }, [shoppingItems, shoppingListName, shoppingLocation, shoppingDate, shoppingBuyerName, showActiveItems]);

  // Shopping history state
  const [historyList, setHistoryList] = useState<ShoppingListHistory[]>(() => {
    const saved = localStorage.getItem('ff_shopping_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('ff_shopping_history', JSON.stringify(historyList));
  }, [historyList]);

  // UI state managers
  const [catalogSearch, setCatalogSearch] = useState('');
  const [activeListSearch, setActiveListSearch] = useState('');
  const [filterPendingOnly, setFilterPendingOnly] = useState<boolean>(false);
  const [selectedCatalogCategory, setSelectedCatalogCategory] = useState('Todas');
  
  // Dynamic categories state
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('ff_shopping_categories_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return SHOPPING_CATEGORIES;
  });

  useEffect(() => {
    localStorage.setItem('ff_shopping_categories_v2', JSON.stringify(categories));
  }, [categories]);

  const [editCategory, setEditCategory] = useState<string>('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showCatalogDropdown, setShowCatalogDropdown] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');

  // Custom creator fields
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Mercearia Seca');
  
  // Quick direct add custom catalog inputs
  const [quickAddName, setQuickAddName] = useState('');
  const [quickAddCategory, setQuickAddCategory] = useState('Mercearia Seca');

  // Edit popups/inline management
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(1);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editName, setEditName] = useState<string>('');

  // Selected history item viewer modal
  const [selectedHistory, setSelectedHistory] = useState<ShoppingListHistory | null>(null);

  // Bulk operation tracking
  const [bulkSelectAll, setBulkSelectAll] = useState(false);

  // Mobile responsive views helper
  const [mobileActivePanel, setMobileActivePanel] = useState<'items' | 'catalog'>('items');
  const [mobileHistoryPanel, setMobileHistoryPanel] = useState<'list' | 'detail'>('list');

  // Auto update bulkSelectAll based on selection of activeItems
  useEffect(() => {
    if (activeItems.length === 0) {
      setBulkSelectAll(false);
    } else {
      setBulkSelectAll(activeItems.every(t => t.selected));
    }
  }, [activeItems]);

  // Saved Pre-lists Array (Supports multiple saves)
  const [savedPreLists, setSavedPreLists] = useState<Array<{
    id: string;
    name: string;
    createdAt: string;
    location: string;
    buyerName: string;
    items: ShoppingItem[];
  }>>(() => {
    const raw = localStorage.getItem('ff_saved_pre_lists_v2');
    let lists = raw ? JSON.parse(raw) : [];
    
    // Migra a antiga única lista de rascunho se existir e se não tiver nenhuma salva ainda
    const legacy = localStorage.getItem('ff_saved_draft_pre_list');
    if (legacy && lists.length === 0) {
      try {
        const parsed = JSON.parse(legacy);
        lists = [{
          id: 'prelist-legacy',
          name: parsed.name || 'Última Pré-Lista Salva',
          createdAt: parsed.createdAt || 'Anterior',
          location: parsed.location || '',
          buyerName: parsed.buyerName || '',
          items: parsed.items || []
        }];
        localStorage.setItem('ff_saved_pre_lists_v2', JSON.stringify(lists));
      } catch (e) {
        console.error(e);
      }
    }
    return lists;
  });

  const hasSavedPreList = useMemo(() => {
    return savedPreLists.length > 0;
  }, [savedPreLists]);

  const [isLoadModalOpen, setIsLoadModalOpen] = useState<boolean>(false);
  const [preListStatusMessage, setPreListStatusMessage] = useState<string | null>(null);

  // Auto clear status message after 7 seconds
  useEffect(() => {
    if (preListStatusMessage) {
      const timer = setTimeout(() => {
        setPreListStatusMessage(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [preListStatusMessage]);

  // Firebase Refs for tracking Firestore synced states to prevent infinite loop writes
  const lastLoadedActiveRef = useRef<string>('');
  const lastLoadedSavedPreListsRef = useRef<string>('');
  const lastLoadedHistoryRef = useRef<string>('');
  const lastLoadedCatalogCatRef = useRef<string>('');

  const isInitialLoadedActiveRef = useRef<boolean>(false);
  const isInitialLoadedSavedPreListsRef = useRef<boolean>(false);
  const isInitialLoadedHistoryRef = useRef<boolean>(false);
  const isInitialLoadedCatalogCatRef = useRef<boolean>(false);

  // 1. One snapshot of truth - Real-time listener for shopping list data
  useEffect(() => {
    if (!isFirebaseActive() || !syncUid) {
      isInitialLoadedActiveRef.current = false;
      isInitialLoadedSavedPreListsRef.current = false;
      isInitialLoadedHistoryRef.current = false;
      isInitialLoadedCatalogCatRef.current = false;
      lastLoadedActiveRef.current = '';
      lastLoadedSavedPreListsRef.current = '';
      lastLoadedHistoryRef.current = '';
      lastLoadedCatalogCatRef.current = '';
      return;
    }

    isInitialLoadedActiveRef.current = false;
    isInitialLoadedSavedPreListsRef.current = false;
    isInitialLoadedHistoryRef.current = false;
    isInitialLoadedCatalogCatRef.current = false;
    lastLoadedActiveRef.current = '';
    lastLoadedSavedPreListsRef.current = '';
    lastLoadedHistoryRef.current = '';
    lastLoadedCatalogCatRef.current = '';

    // A. Sync Active state
    const activeDocRef = doc(db, 'shopping_data', `${syncUid}_active`);
    const unsubActive = onSnapshot(activeDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const incomingObj = {
          preListItems: data.preListItems || [],
          preListName: data.preListName || 'Minha Pré-Lista',
          preListDate: data.preListDate || '',
          shoppingItems: data.shoppingItems || [],
          shoppingListName: data.shoppingListName || 'Compra de Hoje',
          shoppingLocation: data.shoppingLocation || 'Supermercado Central',
          shoppingDate: data.shoppingDate || '',
          shoppingBuyerName: data.shoppingBuyerName || '',
          showActiveItems: data.showActiveItems !== false
        };
        const incomingStr = JSON.stringify(incomingObj);
        if (incomingStr !== lastLoadedActiveRef.current) {
          lastLoadedActiveRef.current = incomingStr;
          setPreListItems(incomingObj.preListItems);
          setPreListName(incomingObj.preListName);
          setPreListDate(incomingObj.preListDate);
          setShoppingItems(incomingObj.shoppingItems);
          setShoppingListName(incomingObj.shoppingListName);
          setShoppingLocation(incomingObj.shoppingLocation);
          setShoppingDate(incomingObj.shoppingDate);
          setShoppingBuyerName(incomingObj.shoppingBuyerName);
          setShowActiveItems(incomingObj.showActiveItems);
        }
        isInitialLoadedActiveRef.current = true;
      } else {
        // Create initial sync doc in Firestore from localStorage
        const currentActiveObj = {
          preListItems,
          preListName,
          preListDate,
          shoppingItems,
          shoppingListName,
          shoppingLocation,
          shoppingDate,
          shoppingBuyerName,
          showActiveItems
        };
        const activeStr = JSON.stringify(currentActiveObj);
        lastLoadedActiveRef.current = activeStr;
        setDoc(activeDocRef, {
          id: `${syncUid}_active`,
          userId: syncUid,
          dataType: 'active',
          ...currentActiveObj,
          updatedAt: new Date().toISOString()
        })
        .then(() => {
          isInitialLoadedActiveRef.current = true;
        })
        .catch(err => {
          console.error("Erro ao migrar listas de compras ativas:", err);
          isInitialLoadedActiveRef.current = true;
        });
      }
    });

    // B. Sync Saved Pre-lists state
    const savedPreListsDocRef = doc(db, 'shopping_data', `${syncUid}_saved_prelists`);
    const unsubSavedPreLists = onSnapshot(savedPreListsDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const list = data.savedPreLists || [];
        const incomingStr = JSON.stringify(list);
        if (incomingStr !== lastLoadedSavedPreListsRef.current) {
          lastLoadedSavedPreListsRef.current = incomingStr;
          setSavedPreLists(list);
        }
        isInitialLoadedSavedPreListsRef.current = true;
      } else {
        const currentStr = JSON.stringify(savedPreLists);
        lastLoadedSavedPreListsRef.current = currentStr;
        setDoc(savedPreListsDocRef, {
          id: `${syncUid}_saved_prelists`,
          userId: syncUid,
          dataType: 'saved_prelists',
          savedPreLists,
          updatedAt: new Date().toISOString()
        })
        .then(() => {
          isInitialLoadedSavedPreListsRef.current = true;
        })
        .catch(err => {
          console.error("Erro ao migrar pre-listas salvas:", err);
          isInitialLoadedSavedPreListsRef.current = true;
        });
      }
    });

    // C. Sync History state
    const historyDocRef = doc(db, 'shopping_data', `${syncUid}_history`);
    const unsubHistory = onSnapshot(historyDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const list = data.historyList || [];
        const incomingStr = JSON.stringify(list);
        if (incomingStr !== lastLoadedHistoryRef.current) {
          lastLoadedHistoryRef.current = incomingStr;
          setHistoryList(list);
        }
        isInitialLoadedHistoryRef.current = true;
      } else {
        const currentStr = JSON.stringify(historyList);
        lastLoadedHistoryRef.current = currentStr;
        setDoc(historyDocRef, {
          id: `${syncUid}_history`,
          userId: syncUid,
          dataType: 'history',
          historyList,
          updatedAt: new Date().toISOString()
        })
        .then(() => {
          isInitialLoadedHistoryRef.current = true;
        })
        .catch(err => {
          console.error("Erro ao migrar historico de compras:", err);
          isInitialLoadedHistoryRef.current = true;
        });
      }
    });

    // D. Sync Catalog and Categories state
    const catalogDocRef = doc(db, 'shopping_data', `${syncUid}_catalog_categories`);
    const unsubCatalog = onSnapshot(catalogDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const incomingObj = {
          standardCatalog: data.standardCatalog || [],
          categories: data.categories || []
        };
        const incomingStr = JSON.stringify(incomingObj);
        if (incomingStr !== lastLoadedCatalogCatRef.current) {
          lastLoadedCatalogCatRef.current = incomingStr;
          setStandardCatalog(incomingObj.standardCatalog);
          setCategories(incomingObj.categories);
        }
        isInitialLoadedCatalogCatRef.current = true;
      } else {
        const currentCatalogCatObj = {
          standardCatalog,
          categories
        };
        const catalogCatStr = JSON.stringify(currentCatalogCatObj);
        lastLoadedCatalogCatRef.current = catalogCatStr;
        setDoc(catalogDocRef, {
          id: `${syncUid}_catalog_categories`,
          userId: syncUid,
          dataType: 'catalog_categories',
          ...currentCatalogCatObj,
          updatedAt: new Date().toISOString()
        })
        .then(() => {
          isInitialLoadedCatalogCatRef.current = true;
        })
        .catch(err => {
          console.error("Erro ao migrar catalogo e categorias:", err);
          isInitialLoadedCatalogCatRef.current = true;
        });
      }
    });

    return () => {
      unsubActive();
      unsubSavedPreLists();
      unsubHistory();
      unsubCatalog();
    };
  }, [syncUid]);

  // Unified Local Storage and Firestore saving effect for active lists
  useEffect(() => {
    localStorage.setItem('ff_pre_list_items', JSON.stringify(preListItems));
    localStorage.setItem('ff_pre_list_name', preListName);
    localStorage.setItem('ff_pre_list_date', preListDate);
    localStorage.setItem('ff_shopping_items', JSON.stringify(shoppingItems));
    localStorage.setItem('ff_shopping_list_name', shoppingListName);
    localStorage.setItem('ff_shopping_location', shoppingLocation);
    localStorage.setItem('ff_shopping_date', shoppingDate);
    localStorage.setItem('ff_shopping_buyer_name', shoppingBuyerName);
    localStorage.setItem('ff_show_active_items', String(showActiveItems));

    if (isFirebaseActive() && syncUid) {
      if (!isInitialLoadedActiveRef.current) return;
      const currentActiveObj = {
        preListItems,
        preListName,
        preListDate,
        shoppingItems,
        shoppingListName,
        shoppingLocation,
        shoppingDate,
        shoppingBuyerName,
        showActiveItems
      };
      const activeStr = JSON.stringify(currentActiveObj);
      if (activeStr !== lastLoadedActiveRef.current) {
        lastLoadedActiveRef.current = activeStr;
        const activeDocRef = doc(db, 'shopping_data', `${syncUid}_active`);
        setDoc(activeDocRef, {
          id: `${syncUid}_active`,
          userId: syncUid,
          dataType: 'active',
          ...currentActiveObj,
          updatedAt: new Date().toISOString()
        }).catch(err => console.error("Erro ao salvar lista ativa no Firestore:", err));
      }
    }
  }, [
    preListItems, preListName, preListDate, 
    shoppingItems, shoppingListName, shoppingLocation, shoppingDate, shoppingBuyerName, 
    showActiveItems, syncUid
  ]);

  // History sync effect
  useEffect(() => {
    localStorage.setItem('ff_shopping_history', JSON.stringify(historyList));
    if (isFirebaseActive() && syncUid) {
      if (!isInitialLoadedHistoryRef.current) return;
      const historyListStr = JSON.stringify(historyList);
      if (historyListStr !== lastLoadedHistoryRef.current) {
        lastLoadedHistoryRef.current = historyListStr;
        const historyDocRef = doc(db, 'shopping_data', `${syncUid}_history`);
        setDoc(historyDocRef, {
          id: `${syncUid}_history`,
          userId: syncUid,
          dataType: 'history',
          historyList,
          updatedAt: new Date().toISOString()
        }).catch(err => console.error("Erro ao salvar historico no Firestore:", err));
      }
    }
  }, [historyList, syncUid]);

  // Saved Pre-lists sync effect
  useEffect(() => {
    localStorage.setItem('ff_saved_pre_lists_v2', JSON.stringify(savedPreLists));
    if (isFirebaseActive() && syncUid) {
      if (!isInitialLoadedSavedPreListsRef.current) return;
      const savedPreListsStr = JSON.stringify(savedPreLists);
      if (savedPreListsStr !== lastLoadedSavedPreListsRef.current) {
        lastLoadedSavedPreListsRef.current = savedPreListsStr;
        const savedPreListsDocRef = doc(db, 'shopping_data', `${syncUid}_saved_prelists`);
        setDoc(savedPreListsDocRef, {
          id: `${syncUid}_saved_prelists`,
          userId: syncUid,
          dataType: 'saved_prelists',
          savedPreLists,
          updatedAt: new Date().toISOString()
        }).catch(err => console.error("Erro ao salvar pre-listas arquivadas no Firestore:", err));
      }
    }
  }, [savedPreLists, syncUid]);

  // Catalog/Categories sync effect
  useEffect(() => {
    localStorage.setItem('ff_shopping_categories_v2', JSON.stringify(categories));
    if (isFirebaseActive() && syncUid) {
      if (!isInitialLoadedCatalogCatRef.current) return;
      const catalogCatObj = {
        standardCatalog,
        categories
      };
      const catalogCatStr = JSON.stringify(catalogCatObj);
      if (catalogCatStr !== lastLoadedCatalogCatRef.current) {
        lastLoadedCatalogCatRef.current = catalogCatStr;
        const catalogDocRef = doc(db, 'shopping_data', `${syncUid}_catalog_categories`);
        setDoc(catalogDocRef, {
          id: `${syncUid}_catalog_categories`,
          userId: syncUid,
          dataType: 'catalog_categories',
          ...catalogCatObj,
          updatedAt: new Date().toISOString()
        }).catch(err => console.error("Erro ao salvar catalogo/categorias no Firestore:", err));
      }
    }
  }, [standardCatalog, categories, syncUid]);

  const handleSaveDraftPreList = () => {
    if (!assertAuth()) return;
    if (preListItems.length === 0) {
      safeAlert('Sua pré-lista está vazia. Adicione alguns itens antes de salvar.');
      return;
    }
    
    const existingIndex = savedPreLists.findIndex(l => l.name.trim().toLowerCase() === preListName.trim().toLowerCase());
    
    const newPreList = {
      id: existingIndex >= 0 ? savedPreLists[existingIndex].id : `pre-list-${Date.now()}`,
      name: preListName.trim() || 'Lista Sem Nome',
      createdAt: new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      location: 'Supermercado',
      buyerName: '',
      items: preListItems.map(item => ({
        ...item,
        checked: false,      // Reset checked states when preparing the pre-list for market
        notAvailable: false, // Reset notAvailable states for the prelist
        selected: false
      }))
    };
    
    let updated;
    if (existingIndex >= 0) {
      updated = [...savedPreLists];
      updated[existingIndex] = newPreList;
    } else {
      updated = [newPreList, ...savedPreLists];
    }
    
    setSavedPreLists(updated);
    localStorage.setItem('ff_saved_pre_lists_v2', JSON.stringify(updated));
    setPreListStatusMessage(`🎉 Pré-lista "${newPreList.name}" salva com sucesso! No ambiente "Indo as Compras", carregue-a.`);
  };

  const handleNewList = () => {
    if (!assertAuth()) return;
    if (preListItems.length > 0 || preListName !== '') {
      if (!safeConfirm('Deseja realmente iniciar uma Nova Pré-Lista? Isso limpará os itens atuais de planejamento.')) {
        return;
      }
    }
    setPreListItems([]);
    setPreListName('');
    setPreListDate('');
    localStorage.setItem('ff_pre_list_items', JSON.stringify([]));
    localStorage.setItem('ff_pre_list_name', '');
    localStorage.setItem('ff_pre_list_date', '');
    setPreListStatusMessage('✨ Começando uma nova pré-lista em branco!');
  };

  const handleSaveAsPreList = () => {
    if (!assertAuth()) return;
    if (activeItems.length === 0) {
      safeAlert('Sua lista ativa está vazia. Adicione alguns itens antes de salvar com outro nome.');
      return;
    }
    const newName = safePrompt('Salvar como... digite o novo nome para esta lista:', listName);
    if (newName === null) return; // Cancelou
    const trimmed = newName.trim();
    if (!trimmed) {
      safeAlert('O nome da lista não pode ser vazio para salvar.');
      return;
    }

    const newPreList = {
      id: `pre-list-${Date.now()}`,
      name: trimmed,
      createdAt: new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      location: purchaseLocation.trim() || 'Supermercado',
      buyerName: buyerName.trim() || 'Não especificado',
      items: activeItems.map(item => ({
        ...item,
        checked: false,      // Limpa os estados marcados para a nova pré-lista
        notAvailable: false,
        selected: false
      }))
    };
    
    const updated = [newPreList, ...savedPreLists];
    setSavedPreLists(updated);
    localStorage.setItem('ff_saved_pre_lists_v2', JSON.stringify(updated));
    setListName(trimmed); // Atualiza o nome da lista ativa atual para o novo nome salvo!
    setPreListStatusMessage(`🎉 Lista salva com sucesso sob o novo nome "${trimmed}"!`);
  };

  const handleSelectPreList = (list: any) => {
    if (!assertAuth()) return;
    try {
      if (!list) {
        safeAlert("Ocorreu um erro: lista inválida.");
        return;
      }
      
      const safeItems = Array.isArray(list.items) ? list.items : [];
      const today = new Date().toISOString().split('T')[0];
      
      if (subTab === 'prelist') {
        if (preListItems.length > 0) {
          if (!safeConfirm(`Esta ação irá substituir os itens atuais da sua pré-lista em edição por "${list.name}". Deseja continuar?`)) {
            return;
          }
        }
        
        // Map elements safely
        const loadedItems = safeItems.map((item: any) => ({
          ...item,
          id: item.id || `item-${Date.now()}-${Math.random()}`,
          checked: false,
          notAvailable: false,
          selected: false
        }));
        
        setPreListItems(loadedItems);
        localStorage.setItem('ff_pre_list_items', JSON.stringify(loadedItems));
        
        const listNameValue = list.name || '';
        setPreListName(listNameValue);
        localStorage.setItem('ff_pre_list_name', listNameValue);
        
        setPreListDate(today);
        localStorage.setItem('ff_pre_list_date', today);
        
        setPreListStatusMessage(`📥 Pré-lista "${listNameValue}" (com ${loadedItems.length} itens) carregada para edição!`);
      } else {
        if (shoppingItems.length > 0) {
          if (!safeConfirm(`Esta ação irá substituir os itens atuais da sua compra em andamento por "${list.name}". Deseja continuar?`)) {
            return;
          }
        }
        
        // Map elements safely
        const loadedItems = safeItems.map((item: any) => ({
          ...item,
          id: item.id || `item-${Date.now()}-${Math.random()}`,
          checked: false,
          notAvailable: false,
          selected: false
        }));
        
        setShoppingItems(loadedItems);
        localStorage.setItem('ff_shopping_items', JSON.stringify(loadedItems));
        
        const listNameValue = list.name || '';
        setShoppingListName(listNameValue);
        localStorage.setItem('ff_shopping_list_name', listNameValue);
        
        const listLocationValue = list.location || '';
        setShoppingLocation(listLocationValue);
        localStorage.setItem('ff_shopping_location', listLocationValue);
        
        const listBuyerValue = list.buyerName || '';
        setShoppingBuyerName(listBuyerValue);
        localStorage.setItem('ff_shopping_buyer_name', listBuyerValue);
        
        setShoppingDate(today);
        localStorage.setItem('ff_shopping_date', today);
        
        setPreListStatusMessage(`📥 Pré-lista "${listNameValue}" (com ${loadedItems.length} itens) carregada para compras! 🛒`);
      }
      
      setIsLoadModalOpen(false);
    } catch (error: any) {
      console.error("Erro ao selecionar a lista:", error);
      safeAlert("Não foi possível carregar a lista selecionada: " + error.message);
    }
  };

  const handleDeleteSavedPreList = (e: React.MouseEvent, listId: string) => {
    if (!assertAuth()) return;
    e.stopPropagation(); // Evita selecionar a lista ao clicar no lixo
    if (safeConfirm('Tem certeza de que deseja excluir esta pré-lista salva?')) {
      const filtered = savedPreLists.filter(l => l.id !== listId);
      setSavedPreLists(filtered);
      localStorage.setItem('ff_saved_pre_lists_v2', JSON.stringify(filtered));
    }
  };

  // Check if every active item has been resolved (either checked as bought or marked as notAvailable)
  const isListComplete = useMemo(() => {
    if (activeItems.length === 0) return false;
    return activeItems.every(item => item.checked || item.notAvailable);
  }, [activeItems]);

  // 1. Add standard catalog item directly to active list
  const handleAddCatalogItemToActiveList = (catItem: { id: string; name: string; category: string }) => {
    if (!assertAuth()) return;
    // Check if food standard duplicate exists
    const duplicate = activeItems.find(item => item.name.toLowerCase() === catItem.name.toLowerCase());
    if (duplicate) {
      // Just step increase quantity
      setActiveItems(prev => prev.map(item => 
        item.id === duplicate.id 
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      const newItem: ShoppingItem = {
        id: `act-${Date.now()}-${Math.random()}`,
        name: catItem.name,
        category: catItem.category,
        quantity: 1,
        unitPrice: 0.00,
        subtotal: 0.00,
        checked: false,
        selected: false
      };
      setActiveItems(prev => [newItem, ...prev]);
    }
  };

  // 2. Register complete custom new item and populate standard list & active list
  const handleCreateAndRegisterNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuth()) return;
    if (!newItemName.trim()) {
      safeAlert('Por favor digite o nome do produto.');
      return;
    }

    const cleanedName = newItemName.trim();

    // Add to Standard Catalog database if not exists
    const matchCatalog = standardCatalog.find(p => p.name.toLowerCase() === cleanedName.toLowerCase());
    let catalogId = matchCatalog ? matchCatalog.id : `std-custom-${Date.now()}`;
    
    if (!matchCatalog) {
      const newStandard = {
        id: catalogId,
        name: cleanedName,
        category: newItemCategory
      };
      setStandardCatalog(prev => [newStandard, ...prev]);
    }

    // Embed to active list
    const matchActive = activeItems.find(p => p.name.toLowerCase() === cleanedName.toLowerCase());
    if (matchActive) {
      setActiveItems(prev => prev.map(item => 
        item.id === matchActive.id 
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      const newItem: ShoppingItem = {
        id: `act-${Date.now()}-${Math.random()}`,
        name: cleanedName,
        category: newItemCategory,
        quantity: 1,
        unitPrice: 0.00,
        subtotal: 0.00,
        checked: false,
        selected: false
      };
      setActiveItems(prev => [newItem, ...prev]);
    }

    setNewItemName('');
    safeAlert(`"${cleanedName}" adicionado à lista atual e cadastrado na Lista Padrão!`);
  };

  const handleAddCustomCatalogAndListProduct = (typedName: string) => {
    if (!assertAuth()) return;
    if (!typedName.trim()) return;
    const cleaned = typedName.trim();
    
    // Check if it already exists in the catalog
    const existsInCatalog = standardCatalog.some(item => item.name.toLowerCase() === cleaned.toLowerCase());
    
    // 1. Add to catalog if it's new
    if (!existsInCatalog) {
      const newCatItem = {
        id: `std-custom-${Date.now()}`,
        name: cleaned,
        category: 'Mercearia Seca' // Default category
      };
      setStandardCatalog(prev => [newCatItem, ...prev]);
    }
    
    // 2. Add to activeItems (points to preListItems or shoppingItems depending on subTab)
    const duplicate = activeItems.find(item => item.name.toLowerCase() === cleaned.toLowerCase());
    if (duplicate) {
      setActiveItems(prev => prev.map(item => 
        item.id === duplicate.id 
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      const newItem: ShoppingItem = {
        id: `act-${Date.now()}-${Math.random()}`,
        name: cleaned,
        category: 'Mercearia Seca',
        quantity: 1,
        unitPrice: 0.00,
        subtotal: 0.00,
        checked: false,
        notAvailable: false,
        selected: false
      };
      setActiveItems(prev => [newItem, ...prev]);
    }
    
    // Reset search
    setCatalogSearch('');
  };

  // Dynamic Category creator handler
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuth()) return;
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (categories.some(c => c.toLowerCase() === cleaned.toLowerCase())) {
      safeAlert('Esta categoria já existe!');
      return;
    }
    setCategories(prev => [...prev, cleaned]);
    setNewCategoryName('');
    setQuickAddCategory(cleaned); // Set newly created category as default for next product
    setShowAddCategory(false);
  };

  // 3. Quick catalog item manual builder inside sidebar list
  const handleQuickAddCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuth()) return;
    if (!quickAddName.trim()) return;
    const cleaned = quickAddName.trim();
    if (standardCatalog.some(x => x.name.toLowerCase() === cleaned.toLowerCase())) {
      safeAlert('Este item já está catalogado na lista padrão.');
      return;
    }
    const target = {
      id: `std-custom-${Date.now()}`,
      name: cleaned,
      category: quickAddCategory
    };
    setStandardCatalog(prev => [target, ...prev]);
    // Also push to active list directly for extreme convenience!
    handleAddCatalogItemToActiveList(target);
    setQuickAddName('');
  };

  // 4. Quick row edits updating handlers
  const handleUpdateItemProperty = (id: string, property: keyof Omit<ShoppingItem, 'id' | 'name' | 'category'>, value: any) => {
    if (!assertAuth()) return;
    setActiveItems(prev => prev.map(item => {
      if (item.id === id) {
        const uItem = { ...item, [property]: value };
        // recalculate subtotal
        uItem.subtotal = uItem.quantity * uItem.unitPrice;
        return uItem;
      }
      return item;
    }));
  };

  // Multi select toggler
  const handleToggleSelectItem = (id: string) => {
    if (!assertAuth()) return;
    setActiveItems(prev => prev.map(item => 
      item.id === id ? { ...item, selected: !item.selected } : item
    ));
  };

  // Bulk actions triggers
  const handleToggleSelectAll = () => {
    if (!assertAuth()) return;
    const target = !bulkSelectAll;
    setBulkSelectAll(target);
    setActiveItems(prev => prev.map(item => ({ ...item, selected: target })));
  };

  const handleBulkDelete = () => {
    if (!assertAuth()) return;
    const selectedCount = activeItems.filter(t => t.selected).length;
    if (selectedCount === 0) return;
    if (safeConfirm(`Deseja realmente remover os ${selectedCount} itens selecionados?`)) {
      setActiveItems(prev => prev.filter(t => !t.selected));
    }
  };

  const handleBulkMarkChecked = (checkedState: boolean) => {
    if (!assertAuth()) return;
    setActiveItems(prev => prev.map(item => 
      item.selected ? { ...item, checked: checkedState } : item
    ));
  };

  const handleDeleteItem = (id: string) => {
    if (!assertAuth()) return;
    setActiveItems(prev => prev.filter(item => item.id !== id));
  };

  // Start Inline Editing Modal Mode
  const startEditingMode = (item: ShoppingItem) => {
    setEditingItemId(item.id);
    setEditQty(item.quantity);
    setEditPrice(0); // Inicia zerado para facilitar a digitação imediata no teclado
    setEditName(item.name);
    setEditCategory(item.category || 'Mercearia Seca');
  };

  const saveInlineEditing = () => {
    if (!assertAuth()) return;
    if (!editName.trim()) return;
    const updatedName = editName.trim();
    const oldItem = activeItems.find(item => item.id === editingItemId);

    setActiveItems(prev => prev.map(item => {
      if (item.id === editingItemId) {
        return {
          ...item,
          name: updatedName,
          category: editCategory,
          quantity: Math.max(1, editQty),
          unitPrice: Math.max(0, editPrice),
          subtotal: Math.max(1, editQty) * Math.max(0, editPrice)
        };
      }
      return item;
    }));

    // Sync with standardCatalog if item exists
    if (oldItem) {
      setStandardCatalog(prev => prev.map(catItem => {
        if (catItem.name.toLowerCase() === oldItem.name.toLowerCase()) {
          return {
            ...catItem,
            name: updatedName,
            category: editCategory
          };
        }
        return catItem;
      }));
    }

    setEditingItemId(null);
  };

  // Conclude purchase - saving summary
  const handleConcludePurchase = () => {
    if (!assertAuth()) return;
    if (activeItems.length === 0) {
      safeAlert('Sua lista de compras está completamente vazia.');
      return;
    }

    const grandTotal = activeItems.reduce((acc, curr) => acc + curr.subtotal, 0);
    const totalItemsCount = activeItems.reduce((acc, curr) => acc + curr.quantity, 0);
    const checkedCount = activeItems.filter(i => i.checked).length;

    if (safeConfirm(`Deseja finalizar a compra "${listName}"?\n• Total de Itens: ${totalItemsCount}\n• Valor Total: R$ ${grandTotal.toFixed(2)}\n• Itens riscados no mercado: ${checkedCount} de ${activeItems.length}`)) {
      
      const newHistory: ShoppingListHistory = {
        id: `hist-${Date.now()}`,
        name: listName || 'Rancho Geral',
        location: purchaseLocation || 'Supermercado',
        buyerName: buyerName,
        createdAt: creationDate || new Date().toISOString().split('T')[0],
        completedAt: new Date().toISOString().split('T')[0],
        items: [...activeItems],
        totalAmount: grandTotal,
        totalItems: totalItemsCount
      };

      setHistoryList(prev => [newHistory, ...prev]);
      
      // Clean up inputs and current shopping active items
      setActiveItems([]);
      setListName('Novo Rancho Mensal');
      setPurchaseLocation('Supermercado');
      setBuyerName('');
      const today = new Date().toISOString().split('T')[0];
      setCreationDate(today);

      // Go to history tab
      setSubTab('history');
      safeAlert('Compra gravada com sucesso no seu histórico de despesas!');
    }
  };

  // Format share structure for WhatsApp API
  const handleShareOnWhatsApp = () => {
    if (activeItems.length === 0) {
      safeAlert('Sua lista está vazia para compartilhar.');
      return;
    }

    const grandTotal = activeItems.reduce((acc, curr) => acc + curr.subtotal, 0);
    
    let text = `🛒 *LISTA DE COMPRAS: ${listName.toUpperCase()}*\n`;
    if (buyerName) {
      text += `👤 *Responsável:* ${buyerName}\n`;
    }
    text += `📍 *Local:* ${purchaseLocation}\n`;
    text += `📅 *Criada em:* ${creationDate.split('-').reverse().join('/')}\n`;
    text += `────────────────────\n\n`;

    // Group items by category for cleaner reading
    const grouped: { [key: string]: ShoppingItem[] } = {};
    activeItems.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });

    Object.keys(grouped).forEach(cat => {
      text += `📂 *${cat}*\n`;
      grouped[cat].forEach(item => {
        const checkIcon = item.checked ? '✅' : '◽';
        const priceText = item.unitPrice > 0 
          ? `(R$ ${item.unitPrice.toFixed(2)}/un - Sub: R$ ${item.subtotal.toFixed(2)})` 
          : '';
        text += `${checkIcon} *${item.quantity}x* ${item.name} ${priceText}\n`;
      });
      text += `\n`;
    });

    text += `────────────────────\n`;
    text += `💰 *TOTAL ESTIMADO: R$ ${grandTotal.toFixed(2)}*\n\n`;
    text += `_Lista gerada no Personal Control Finance_`;

    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
  };

  // Catalog item search criteria filters
  const filteredCatalogItems = useMemo(() => {
    return standardCatalog.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(catalogSearch.toLowerCase());
      const matchCat = selectedCatalogCategory === 'Todas' || item.category === selectedCatalogCategory;
      return matchSearch && matchCat;
    });
  }, [standardCatalog, catalogSearch, selectedCatalogCategory]);

  // Active items filter (top search bar in layout)
  const filteredActiveItems = useMemo(() => {
    return activeItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(activeListSearch.toLowerCase());
      const matchesPending = !filterPendingOnly || (
        subTab === 'prelist'
          ? !item.selected
          : (!item.checked && !item.notAvailable)
      );
      return matchesSearch && matchesPending;
    });
  }, [activeItems, activeListSearch, filterPendingOnly, subTab]);

  // Grouped active items index
  const groupedActiveItemsMap = useMemo(() => {
    const groups: Record<string, ShoppingItem[]> = {};
    filteredActiveItems.forEach(item => {
      const cat = item.category || 'Outros';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(item);
    });
    return groups;
  }, [filteredActiveItems]);

  const activeGrandTotal = useMemo(() => {
    return activeItems.reduce((acc, curr) => acc + curr.subtotal, 0);
  }, [activeItems]);

  const activeCheckedTotal = useMemo(() => {
    return activeItems.filter(i => i.checked).reduce((acc, curr) => acc + curr.subtotal, 0);
  }, [activeItems]);

  const activeUncheckedTotal = useMemo(() => {
    return activeItems.filter(i => !i.checked).reduce((acc, curr) => acc + curr.subtotal, 0);
  }, [activeItems]);

  // Remove history item
  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    if (!assertAuth()) return;
    e.stopPropagation();
    if (safeConfirm('Deseja realmente apagar esta compra do histórico de valores?')) {
      setHistoryList(prev => prev.filter(h => h.id !== id));
      if (selectedHistory?.id === id) {
        setSelectedHistory(null);
      }
    }
  };

  // Load a complete historical purchase back onto active list (e.g. template reload)
  const handleReuseHistoryList = (hist: ShoppingListHistory) => {
    if (!assertAuth()) return;
    if (preListItems.length > 0) {
      if (!safeConfirm('Esta ação substituirá seus itens planejados atualmente na Pré-Lista. Continuar?')) {
        return;
      }
    }
    // Clone history items back
    const cloned = hist.items.map(item => ({
      ...item,
      id: `act-${Date.now()}-${Math.random()}`,
      checked: false, // reset shopping state
      notAvailable: false,
      selected: false
    }));
    setPreListItems(cloned);
    setPreListName(`Modelo - ${hist.name}`);
    setSubTab('prelist');
    safeAlert('Os itens desta compra foram recarregados com sucesso na sua Pré-Lista!');
  };

  return (
    <div id="shopping-list-tool" className="space-y-6">
      
      {/* Visual Elegant Header Area */}
      <div className="bg-white border border-[#EBE9E0] rounded-2xl p-6 shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#7A8F7A]/25 text-[#4D614D] border border-[#7A8F7A]/30 text-[9px] uppercase px-2 py-0.5 rounded-md font-black">
              Módulo de Produtividade
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-[#4A4A35] mt-1.5 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#5A5A40]" />
            Lista de Compras & Rancho Familiar
          </h1>
          <p className="text-xs text-[#8C8A7B] leading-relaxed mt-1">
            Planeje compras domésticas, consulte o catálogo padrão, gerencie quantidades e controle o gasto final integrando-o ao orçamento familiar.
          </p>
          {buyerName && (
            <div className="mt-2.5 flex items-center gap-2 text-xs font-bold text-[#5A5A40] bg-[#F2EFE8] px-3 py-1.5 rounded-xl border border-[#D9D7CE]/50 w-fit">
              <span className="text-[10px] uppercase font-black tracking-wider text-[#8C8A7B]">Responsável:</span>
              <span className="text-[#4A4A35] font-black">{buyerName}</span>
            </div>
          )}
        </div>

        {/* Global tab Switcher */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={() => setSubTab('prelist')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'prelist'
                ? 'bg-[#5A5A40] text-white shadow-3xs'
                : 'bg-[#F2EFE8] text-[#8C8A7B] hover:text-[#5A5A40] border border-[#D9D7CE]'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>1) Pré-lista</span>
            {preListItems.length > 0 && (
              <span className="bg-[#C1664A] text-white text-[9px] px-1.5 py-0.2 rounded-full font-black">
                {preListItems.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab('shopping')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'shopping'
                ? 'bg-[#5A5A40] text-white shadow-3xs'
                : 'bg-[#F2EFE8] text-[#8C8A7B] hover:text-[#5A5A40] border border-[#D9D7CE]'
            }`}
          >
            <CartIcon className="w-3.5 h-3.5" />
            <span>2) Indo as Compras</span>
            {shoppingItems.length > 0 && (
              <span className="bg-[#7A8F7A] text-white text-[9px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
                {shoppingItems.length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setSubTab('history')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'history'
                ? 'bg-[#5A5A40] text-white shadow-3xs'
                : 'bg-[#F2EFE8] text-[#8C8A7B] hover:text-[#5A5A40] border border-[#D9D7CE]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>3) Histórico</span>
            {historyList.length > 0 && (
              <span className="bg-slate-700 text-slate-100 text-[9px] px-1.5 py-0.2 rounded-full font-black">
                {historyList.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {subTab === 'prelist' || subTab === 'shopping' ? (
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Mobile Tab-Switcher for Shopping Active List / Catalog */}
          <div className="lg:hidden flex bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE] gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMobileActivePanel('items')}
              className={`flex-1 py-3 px-4 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mobileActivePanel === 'items'
                  ? 'bg-[#5A5A40] text-white shadow-3xs'
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] active:scale-95'
              }`}
            >
              <CartIcon className="w-4 h-4" />
              <span>Minha Lista ({activeItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileActivePanel('catalog')}
              className={`flex-1 py-3 px-4 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mobileActivePanel === 'catalog'
                  ? 'bg-[#5A5A40] text-white shadow-3xs'
                  : 'text-[#8C8A7B] hover:text-[#5A5A40] active:scale-95'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Ver Catálogo</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT PANEL: Standard List Catalog Selection (Col 5) */}
            <div className={`lg:col-span-5 bg-white border border-[#EBE9E0] rounded-2xl p-5 shadow-3xs flex flex-col h-auto lg:h-[780px] ${mobileActivePanel === 'catalog' ? 'flex' : 'hidden lg:flex'}`}>
            <div className="border-b border-[#F2EFE8] pb-4 shrink-0">
              <h2 className="text-sm font-serif font-black text-[#4A4A35] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Catálogo de Produtos Padrão
              </h2>
              <p className="text-[11px] text-[#8C8A7B] mt-0.5">
                Clique nos produtos para adicioná-los instantaneamente à lista ativa.
              </p>
            </div>

            {/* Catalog search/filters */}
            <div className="space-y-2 mt-4 shrink-0">
              {/* Text Search with custom quick addition */}
              <form onSubmit={(e) => {
                e.preventDefault();
                if (catalogSearch.trim()) {
                  handleAddCustomCatalogAndListProduct(catalogSearch);
                }
              }} className="relative flex gap-1.5">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#8C8A7B]" />
                  <input
                    type="text"
                    placeholder="Incluir item (digite e aperte Enter)..."
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-[#F9F8F4] border border-[#D9D7CE] rounded-xl text-xs font-bold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                  />
                </div>
                {catalogSearch.trim() && (
                  <button
                    type="submit"
                    className="bg-[#5A5A40] hover:bg-[#4A4A35] text-white py-1 px-3.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition-all uppercase shrink-0"
                  >
                    OK / Incluir
                  </button>
                )}
              </form>

              {/* Category selector */}
              <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar text-[10px] uppercase font-bold text-[#8C8A7B]">
                <button
                  onClick={() => setSelectedCatalogCategory('Todas')}
                  className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                    selectedCatalogCategory === 'Todas'
                      ? 'bg-[#5A5A40] text-white border-transparent'
                      : 'bg-[#F2EFE8] border-[#D9D7CE] hover:text-[#5A5A40]'
                  }`}
                >
                  Todas
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCatalogCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                      selectedCatalogCategory === cat
                        ? 'bg-[#5A5A40] text-white border-transparent'
                        : 'bg-[#F2EFE8] border-[#D9D7CE] hover:text-[#5A5A40]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List catalog items */}
            <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-3 scrollbar-thin">
              {filteredCatalogItems.length === 0 ? (
                <div className="text-center py-12 text-[#8C8A7B] italic text-xs bg-[#F9F8F4]/50 rounded-xl border border-dashed border-[#D9D7CE]">
                  Nenhum produto encontrado neste catálogo.
                </div>
              ) : (
                // Group by Category inside view
                Object.keys(
                  filteredCatalogItems.reduce<{ [key: string]: typeof filteredCatalogItems }>((acc, curr) => {
                    if (!acc[curr.category]) acc[curr.category] = [];
                    acc[curr.category].push(curr);
                    return acc;
                  }, {})
                ).map(catName => {
                  const itemsInCat = filteredCatalogItems.filter(item => item.category === catName);
                  if (itemsInCat.length === 0) return null;
                  return (
                    <div key={catName} className="space-y-1">
                      <h4 className="text-[10px] uppercase font-black tracking-wider text-[#7A786B] pl-1.5 pt-1.5 flex justify-between items-center">
                        <span>{catName}</span>
                        <span className="font-mono bg-[#EBE9E0] px-1 rounded-md text-[9px] text-[#5A5A40]">
                          {itemsInCat.length}
                        </span>
                      </h4>
                      <div className="grid grid-cols-1 gap-1">
                        {itemsInCat.map(catItem => {
                          const quantityInActive = activeItems.find(x => x.name.toLowerCase() === catItem.name.toLowerCase())?.quantity || 0;
                          return (
                            <button
                              key={catItem.id}
                              onClick={() => handleAddCatalogItemToActiveList(catItem)}
                              className="px-3 py-1.5 bg-[#F9F8F4] hover:bg-[#F2EFE8] border border-[#D9D7CE]/50 rounded-lg text-left text-xs text-[#3D3D3D] transition-all flex items-center justify-between group cursor-pointer"
                            >
                              <span className="truncate pr-1 group-hover:text-[#5A5A40] group-hover:font-semibold">
                                {catItem.name}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {quantityInActive > 0 && (
                                  <span className="bg-[#C1664A] text-white font-extrabold text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                                    {quantityInActive}
                                  </span>
                                )}
                                <span className="text-[10px] text-emerald-700 bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20 opacity-0 group-hover:opacity-100 transition-opacity font-extrabold">
                                  + Adicionar
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* QUICK REGISTER FORM at the bottom */}
            <div className="border-t border-[#F2EFE8] pt-4 mt-auto shrink-0 space-y-2 select-none">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black text-[#7A786B]">Cadastrar Novo Produto</span>
                <button
                  type="button"
                  onClick={() => setShowAddCategory(!showAddCategory)}
                  className="text-[10px] text-[#7A8F7A] font-extrabold uppercase hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {showAddCategory ? '❌ Fechar' : '➕ Nova Categoria'}
                </button>
              </div>

              {showAddCategory ? (
                <form onSubmit={handleCreateCategory} className="bg-[#F9F8F4] p-3 rounded-xl border border-[#D9D7CE]/50 space-y-2 animate-in fade-in duration-200">
                  <span className="text-[9px] uppercase font-bold text-[#8C8A7B] block">Nome da Nova Categoria</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: Bebidas Importadas"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 bg-white border border-[#D9D7CE] rounded-xl text-xs outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                    />
                    <button
                      type="submit"
                      className="bg-[#7A8F7A] hover:bg-[#5A5A40] text-white py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Criar
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleQuickAddCatalogItem} className="space-y-2 pb-1">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Nome do produto... ex: Goiabada"
                      value={quickAddName}
                      onChange={(e) => setQuickAddName(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#F9F8F4] border border-[#D9D7CE] rounded-xl text-xs outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                    />
                    <select
                      value={quickAddCategory}
                      onChange={(e) => setQuickAddCategory(e.target.value)}
                      className="px-2 py-1.5 bg-[#F9F8F4] border border-[#D9D7CE] rounded-xl text-xs outline-none cursor-pointer"
                    >
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#7A8F7A] hover:bg-[#5A5A40] text-white py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Salvar Catálogo & Adicionar</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Current Active Shopping List (Col 7) */}
          <div className={`lg:col-span-7 bg-white border border-[#EBE9E0] rounded-2xl p-5 shadow-3xs flex flex-col h-auto lg:h-[780px] ${mobileActivePanel === 'items' ? 'flex' : 'hidden lg:flex'}`}>
            
            {/* Metadata Fields (Location, Name, Date, Responsible) */}
            <div className="bg-[#F9F8F4] border border-[#EBE9E0] p-4 rounded-xl shrink-0 space-y-3">
              {subTab === 'prelist' ? (
                /* PRE-LIST HEADER (Planning): Only listName and creationDate */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Nome da Lista</label>
                    <input
                      type="text"
                      value={listName}
                      onChange={(e) => setListName(e.target.value)}
                      placeholder="ex: Rancho Mensal"
                      className="w-full px-2.5 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-bold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Data de Criação</label>
                    <div className="relative">
                      <Calendar className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#8C8A7B]" />
                      <input
                        type="date"
                        value={creationDate}
                        onChange={(e) => setCreationDate(e.target.value)}
                        className="w-full pl-8 pr-2 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* SHOPPING HEADER (Market day): listName, purchaseLocation, shoppingDate, buyerName */
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Nome da Lista</label>
                    <input
                      type="text"
                      value={listName}
                      onChange={(e) => setListName(e.target.value)}
                      placeholder="ex: Rancho Mensal"
                      className="w-full px-2.5 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-bold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Local da Compra</label>
                    <div className="relative">
                      <MapPin className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#8C8A7B]" />
                      <input
                        type="text"
                        value={purchaseLocation}
                        onChange={(e) => setPurchaseLocation(e.target.value)}
                        placeholder="ex: Supermercado"
                        className="w-full pl-8 pr-2 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Data de Compra</label>
                    <div className="relative">
                      <Calendar className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#8C8A7B]" />
                      <input
                        type="date"
                        value={creationDate}
                        onChange={(e) => setCreationDate(e.target.value)}
                        className="w-full pl-8 pr-2 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-[#7A786B] tracking-wider block mb-1">Responsável</label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="ex: Renato"
                      className="w-full px-2.5 py-1 bg-white border border-[#D9D7CE] rounded-lg text-xs font-semibold focus:ring-1 focus:ring-[#7A8F7A] outline-none font-bold"
                    />
                  </div>
                </div>
              )}

              {/* Action buttons and Mode Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#D9D7CE]/30">
                <div className="text-[10px] text-[#7A786B] font-medium flex items-center gap-1.5">
                  <span className="font-bold">Ambiente:</span>
                  {subTab === 'prelist' ? (
                    <span className="bg-[#7A8F7A]/20 text-[#4D614D] px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider border border-[#7A8F7A]/30">
                      1) Planejamento de Pré-Lista
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider border border-amber-200">
                      2) Indo as Compras (Mercado)
                    </span>
                  )}
                </div>
                
                <div className="flex flex-wrap items-center gap-1.5">
                  {subTab === 'prelist' ? (
                    <>
                      {/* Create New List Button */}
                      <button
                        type="button"
                        onClick={handleNewList}
                        className="bg-sky-50 hover:bg-sky-100 text-sky-850 border border-sky-300 py-1.5 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-3xs"
                        title="Iniciar nova lista limpa do zero"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Nova Lista</span>
                      </button>

                      {/* Load saved Pre-list button */}
                      <button
                        type="button"
                        onClick={() => setIsLoadModalOpen(true)}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 py-1.5 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-3xs"
                        title="Escolher uma pré-lista salva para editar ou gerenciar"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Carregar Lista</span>
                      </button>

                      {/* Save Pre-list button */}
                      <button
                        type="button"
                        onClick={handleSaveDraftPreList}
                        className="bg-[#5A5A40] hover:bg-[#4A4A35] text-white py-1.5 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-3xs"
                        title="Atualizar ou salvar pré-lista corrente"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Salvar Lista</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Only Carregar Lista / Load list button in Shopping */}
                      <button
                        type="button"
                        onClick={() => setIsLoadModalOpen(true)}
                        className="bg-[#5A5A40] hover:bg-[#4A4A35] text-white py-1.5 px-3 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                        title="Clique para carregar uma pré-lista salva para ir ao mercado"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Carregar Lista</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Toast feedback banner */}
              {preListStatusMessage && (
                <div id="prelist-alert-msg" className="mt-2 text-xs text-[#4D614D] bg-emerald-500/10 py-2 px-3 rounded-lg border border-emerald-500/20 animate-pulse font-bold">
                  {preListStatusMessage}
                </div>
              )}

            </div>

            {/* Filter active products bar + Multi Select buttons + Searchable quick add dropdown */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mt-4 pb-3 border-b border-[#F2EFE8] shrink-0 relative">
              {/* Internal Active items Search + Pending Filter */}
              <div className="flex flex-wrap items-center gap-2.5 flex-1 w-full">
                <div className="relative flex-1 min-w-[140px]">
                  <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-[#8C8A7B]" />
                  <input
                    type="text"
                    placeholder="Filtrar itens na lista ativa..."
                    value={activeListSearch}
                    onChange={(e) => setActiveListSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1 bg-[#F9F8F4] border border-[#D9D7CE] rounded-lg text-xs focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                  />
                </div>

                {/* Filtro de itens pendentes (Sem Check para Pré-lista, Não riscados para Indo as Compras) */}
                <button
                  type="button"
                  onClick={() => setFilterPendingOnly(!filterPendingOnly)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer select-none active:scale-95 ${
                    filterPendingOnly
                      ? 'bg-[#E3EDE3] border-[#7A8F7A] text-[#2F3E2F] font-bold shadow-3xs'
                      : 'bg-[#F9F8F4] border-[#D9D7CE] text-[#5A5A40] hover:bg-white'
                  }`}
                  title={
                    subTab === 'prelist'
                      ? (filterPendingOnly ? "Mostrando apenas itens sem seleção (sem check). Clique para mostrar tudo." : "Filtrar para ver somente linhas sem o Check (não selecionadas)")
                      : (filterPendingOnly ? "Mostrando apenas itens pendentes. Clique para mostrar tudo." : "Filtrar para ver apenas itens pendentes (não riscados)")
                  }
                >
                  <Filter className={`w-3 h-3 ${filterPendingOnly ? 'text-[#3E5C3E] fill-[#3E5C3E]/10' : 'text-[#8C8A7B]'}`} />
                  <span>
                    {filterPendingOnly 
                      ? (subTab === 'prelist' ? 'Sem Check' : 'Apenas Pendentes')
                      : 'Todos os Itens'
                    }
                  </span>
                  <span className={`text-[9px] font-mono rounded-full px-1.5 leading-none py-0.5 ${
                    filterPendingOnly 
                      ? 'bg-[#BCD2BC] text-[#1E301E]' 
                      : 'bg-[#EBE9E0] text-[#7A786B]'
                  }`}>
                    {subTab === 'prelist'
                      ? activeItems.filter(i => !i.selected).length
                      : activeItems.filter(i => !i.checked && !i.notAvailable).length
                    }
                  </span>
                </button>
              </div>

              {/* Botão de + para adicionar item do catálogo no grid */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowCatalogDropdown(!showCatalogDropdown);
                    setDropdownSearch('');
                  }}
                  className="bg-[#7A8F7A] hover:bg-[#5A5A40] text-white py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-3xs active:scale-95 whitespace-nowrap"
                  title="Pesquisar e adicionar item do catálogo"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11px]">Adicionar do Catálogo</span>
                </button>

                {/* Dropdown list for catalog items */}
                {showCatalogDropdown && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-[#D9D7CE] rounded-xl shadow-xl z-50 p-3 animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col max-h-96">
                    <div className="flex items-center justify-between border-b border-[#F2EFE8] pb-2 mb-2">
                      <span className="text-[10px] uppercase font-black text-[#5A5A40]">Adicionar do Catálogo</span>
                      <button 
                        type="button"
                        onClick={() => setShowCatalogDropdown(false)}
                        className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="relative mb-2 shrink-0">
                      <Search className="absolute left-2.5 top-2 w-3 h-3 text-[#8C8A7B]" />
                      <input
                        type="text"
                        autoFocus
                        placeholder="Pesquisar produto por digitação..."
                        value={dropdownSearch}
                        onChange={(e) => setDropdownSearch(e.target.value)}
                        className="w-full pl-7 pr-3 py-1 bg-[#F9F8F4] border border-[#D9D7CE] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                      />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-0.5 divide-y divide-slate-100 pr-0.5 max-h-56 scrollbar-thin">
                      {standardCatalog
                        .filter(item => item.name.toLowerCase().includes(dropdownSearch.toLowerCase()) || item.category.toLowerCase().includes(dropdownSearch.toLowerCase()))
                        .map(item => {
                          const quantityInActive = activeItems.find(x => x.name.toLowerCase() === item.name.toLowerCase())?.quantity || 0;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                handleAddCatalogItemToActiveList(item);
                              }}
                              className="w-full px-2 py-1.5 hover:bg-[#F9F8F4] rounded-lg text-left text-xs flex items-center justify-between transition-colors cursor-pointer group"
                            >
                              <div className="truncate pr-1 group-hover:text-[#5A5A40]">
                                <span className="block truncate font-bold text-slate-700">{item.name}</span>
                                <span className="block text-[8px] uppercase tracking-wider text-[#8C8A7B] leading-none mt-0.5">
                                  {item.category}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 select-none">
                                {quantityInActive > 0 && (
                                  <span className="bg-[#5A5A40] text-amber-200 font-mono font-extrabold text-[8px] rounded-full w-4 h-4 flex items-center justify-center">
                                    {quantityInActive}
                                  </span>
                                )}
                                <span className="text-[9px] text-[#7A8F7A] font-bold bg-[#7A8F7A]/10 px-1.5 py-0.5 rounded group-hover:bg-[#7A8F7A] group-hover:text-white transition-all">
                                  + Add
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      {standardCatalog.filter(item => item.name.toLowerCase().includes(dropdownSearch.toLowerCase())).length === 0 && (
                        <div className="text-center py-4 text-xs text-[#8C8A7B] italic">
                          Ops! Produto não cadastrado ainda.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* MULTI REGISTER SELECTOR TOOL BAR */}
            {activeItems.length > 0 && (
              <div className="bg-[#F2EFE8] px-3 py-2 rounded-lg flex items-center justify-between gap-2 shrink-0 text-xs text-[#5A5A40] mt-3">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleToggleSelectAll}
                    className="p-1 text-[#5A5A40] hover:text-black hover:bg-white/40 rounded transition-colors"
                    title={bulkSelectAll ? "Desmarcar todos para multi ação" : "Selecionar todos para multi ação"}
                  >
                    {bulkSelectAll ? (
                      <CheckSquare className="w-4 h-4 text-[#5A5A40]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8C8A7B]" />
                    )}
                  </button>
                  <span className="font-bold text-[11px]">
                    {activeItems.filter(t => t.selected).length} de {activeItems.length} selecionados
                  </span>
                </div>
                
                {activeItems.some(x => x.selected) && (
                  <div className="flex items-center gap-1.5">
                    {/* Mark as Checked/unchecked */}
                    <button
                      onClick={() => handleBulkMarkChecked(true)}
                      className="bg-white/70 hover:bg-white text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all"
                    >
                      ✓ No Carrinho
                    </button>
                    <button
                      onClick={() => handleBulkMarkChecked(false)}
                      className="bg-white/70 hover:bg-white text-yellow-800 border border-yellow-250 px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all"
                    >
                      ↩ Desmarcar
                    </button>
                    {/* Delete multiple selected */}
                    <button
                      onClick={handleBulkDelete}
                      className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 p-1 rounded transition-all"
                      title="Excluir selecionados"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ACTIVE LIST CONTENT TABLE (Qty, V. Unit, Auto sub-total) */}
            <div className="flex-grow lg:overflow-y-auto mt-3 lg:pr-1 scrollbar-thin overflow-visible h-auto">
              {filteredActiveItems.length === 0 ? (
                <div className="text-center py-20 text-[#8C8A7B] bg-[#F9F8F4]/30 rounded-2xl border border-dashed border-[#D9D7CE] space-y-2">
                  <ShoppingBag className="w-12 h-12 text-[#D9D7CE] mx-auto opacity-75" />
                  <p className="text-xs italic">Sua lista ativa está silenciosa.</p>
                  <p className="text-[11px] max-w-[280px] mx-auto text-[#8C8A7B]">
                    Busque produtos no catálogo ou adicione itens novos para começar a preencher!
                  </p>
                </div>
              ) : !showActiveItems ? (
                <div className="text-center py-16 text-[#5A5A40] bg-[#F9F8F4] rounded-2xl border border-dashed border-[#D9D7CE] space-y-4 p-5 animate-in fade-in duration-200 shadow-3xs">
                  <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-700">
                    <EyeOff className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#4A4A35]">Itens da Lista Ocultos</h4>
                    <p className="text-[11px] mt-1 text-[#8C8A7B] max-w-[260px] mx-auto">
                      Sua lista de compras possui <strong className="text-[#5A5A40] font-mono">{activeItems.length}</strong> itens planejados que estão temporariamente minimizados.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowActiveItems(true)}
                    className="mx-auto bg-[#5A5A40] hover:bg-[#4A4A35] text-white py-1.5 px-3 rounded-lg text-[10px] font-black uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Exibir Lista ({activeItems.length} Itens)</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktops / Notebooks Wide Table Layout */}
                  <table className="hidden lg:table w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#EBE9E0] text-[10px] uppercase font-extrabold text-[#7A786B] tracking-wider pb-1">
                        <th className="py-2 pl-2 w-8">Sel</th>
                        {subTab === 'shopping' && <th className="py-2 px-1 w-20 text-center">Estado</th>}
                        <th className="py-2 pr-2">Produto</th>
                        <th className="py-2 px-1 w-16 text-center">Qtd</th>
                        <th className="py-2 px-1 w-20 text-right">V. Unit</th>
                        <th className="py-2 px-1 w-24 text-right">Sub-total</th>
                        <th className="py-2 pl-2 w-16 text-center text-[9px]">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(Object.entries(groupedActiveItemsMap) as Array<[string, typeof activeItems]>).map(([category, items]) => (
                        <React.Fragment key={category}>
                          {/* Category divider subheader row in Table */}
                          <tr className="bg-[#F2EFE8]/40 border-y border-[#D9D7CE]/30">
                            <td colSpan={subTab === 'shopping' ? 7 : 6} className="py-2 px-3 text-left font-serif font-black text-[#5A5A40] text-[10px] uppercase tracking-wider">
                              <span className="flex items-center gap-1.5">
                                📂 {category}
                                <span className="text-[9px] font-sans font-extrabold bg-[#7A786B]/20 text-[#4A4A35] px-1.5 py-0.2 rounded-full">
                                  {items.length} {items.length === 1 ? 'item' : 'itens'}
                                </span>
                              </span>
                            </td>
                          </tr>
                          {items.map(item => (
                            <tr 
                              key={item.id} 
                              className={`hover:bg-[#F9F8F4] group transition-all ${
                                item.checked 
                                  ? 'bg-emerald-50/15 text-slate-450 line-through decoration-[#4D614D]/40' 
                                  : item.notAvailable 
                                    ? 'bg-rose-50/20 text-rose-900/40 line-through decoration-red-600 decoration-2' 
                                    : ''
                              }`}
                            >
                              {/* Selector checkbox */}
                              <td className="py-1.5 pl-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={item.selected || false}
                                  onChange={() => handleToggleSelectItem(item.id)}
                                  className="cursor-pointer accent-[#5A5A40] w-3.5 h-3.5 rounded"
                                />
                              </td>

                              {/* Checklist cart indicator check AND Not Available button */}
                              {subTab === 'shopping' && (
                                <td className="py-1.5 px-1 text-center font-bold">
                                  <div className="flex items-center justify-center gap-1.5">
                                    {/* Comprado Button */}
                                    <button
                                      onClick={() => {
                                        const newChecked = !item.checked;
                                        handleUpdateItemProperty(item.id, 'checked', newChecked);
                                        if (newChecked) {
                                          handleUpdateItemProperty(item.id, 'notAvailable', false);
                                        }
                                      }}
                                      className={`p-1 rounded cursor-pointer transition-all ${
                                        item.checked 
                                          ? 'bg-emerald-100 text-emerald-850 border border-emerald-300' 
                                          : 'bg-[#F2EFE8] text-slate-400 hover:bg-emerald-50 hover:text-[#4D614D] border border-[#D9D7CE]'
                                      }`}
                                      title={item.checked ? 'Remover do carrinho (desmarcar)' : 'Marcar como Comprado ✓'}
                                    >
                                      <Check className="w-3.5 h-3.5 stroke-[3px]" />
                                    </button>

                                    {/* Não disponível Button */}
                                    <button
                                      onClick={() => {
                                        const newNotAvail = !item.notAvailable;
                                        handleUpdateItemProperty(item.id, 'notAvailable', newNotAvail);
                                        if (newNotAvail) {
                                          handleUpdateItemProperty(item.id, 'checked', false);
                                        }
                                      }}
                                      className={`p-1 rounded cursor-pointer transition-all ${
                                        item.notAvailable 
                                          ? 'bg-rose-100 text-rose-850 border border-rose-300' 
                                          : 'bg-[#F2EFE8] text-slate-450 hover:bg-rose-50 hover:text-rose-700 border border-[#D9D7CE]'
                                      }`}
                                      title={item.notAvailable ? 'Marcar como disponível novamente' : 'Não disponível / Não encontrado 🚫'}
                                    >
                                      <Ban className="w-3.5 h-3.5 stroke-[2.5px]" />
                                    </button>
                                  </div>
                                </td>
                              )}

                              {/* Name Column */}
                              <td className="py-1.5 pr-2 truncate max-w-[150px] font-medium font-sans">
                                {editingItemId === item.id ? (
                                  <div className="space-y-1">
                                    <input
                                      type="text"
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      className="px-1.5 py-0.5 bg-white border border-[#D9D7CE] rounded-sm text-xs w-full focus:outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                                    />
                                    <select
                                      value={editCategory}
                                      onChange={(e) => setEditCategory(e.target.value)}
                                      className="px-1 py-0.5 bg-white border border-[#D9D7CE] rounded-sm text-[10px] w-full focus:outline-none focus:ring-1 focus:ring-[#7A8F7A] cursor-pointer"
                                    >
                                      {categories.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                      ))}
                                    </select>
                                  </div>
                                ) : (
                                  <div>
                                    <span className="font-bold">{item.name}</span>
                                    <span className="block text-[8px] uppercase tracking-wider text-[#8C8A7B] leading-none mt-0.5">
                                      {item.category}
                                    </span>
                                  </div>
                                )}
                              </td>

                              {/* Quantity Column */}
                              <td className="py-1.5 px-1 text-center font-mono">
                                {editingItemId === item.id ? (
                                  <input
                                    type="number"
                                    min="1"
                                    value={editQty}
                                    onChange={(e) => setEditQty(parseInt(e.target.value) || 1)}
                                    className="px-1 py-0.5 bg-white border border-[#D9D7CE] rounded-sm text-xs font-bold text-center w-12 focus:outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center gap-1 group/qty">
                                    <button
                                      onClick={() => handleUpdateItemProperty(item.id, 'quantity', Math.max(1, item.quantity - 1))}
                                      className="w-4 h-4 rounded-sm bg-[#F2EFE8] hover:bg-[#D9D7CE] font-bold text-[10px] flex items-center justify-center cursor-pointer transition-colors"
                                    >
                                      -
                                    </button>
                                    <span className="font-black text-xs font-mono">{item.quantity}</span>
                                    <button
                                      onClick={() => handleUpdateItemProperty(item.id, 'quantity', item.quantity + 1)}
                                      className="w-4 h-4 rounded-sm bg-[#F2EFE8] hover:bg-[#D9D7CE] font-bold text-[10px] flex items-center justify-center cursor-pointer transition-colors"
                                    >
                                      +
                                    </button>
                                  </div>
                                )}
                              </td>

                              {/* Unit Price Column */}
                              <td className="py-1.5 px-1 text-right font-mono">
                                {editingItemId === item.id ? (
                                  <PriceInput
                                    value={editPrice}
                                    onChange={(val) => setEditPrice(val)}
                                    className="px-1 py-0.5 bg-white border border-[#D9D7CE] rounded-sm text-xs text-right w-16 focus:outline-none focus:ring-1 focus:ring-[#7A8F7A]"
                                  />
                                ) : (
                                  <div className="flex items-center justify-end gap-1">
                                    <span className="text-[10px] text-[#8C8A7B]">R$</span>
                                    <PriceInput
                                      value={item.unitPrice}
                                      onChange={(val) => handleUpdateItemProperty(item.id, 'unitPrice', val)}
                                      className="w-16 bg-transparent hover:bg-white/80 focus:bg-white border-b border-dotted border-[#D9D7CE] hover:border-slate-400 focus:border-slate-800 text-right font-semibold py-0.2 focus:outline-none rounded text-xs"
                                    />
                                  </div>
                                )}
                              </td>

                              {/* Auto Subtotal Column */}
                              <td className="py-1.5 px-1 text-right font-black font-mono text-slate-800">
                                R$ {item.subtotal.toFixed(2)}
                              </td>

                              {/* Actions buttons */}
                              <td className="py-1.5 pl-2 text-center whitespace-nowrap">
                                {editingItemId === item.id ? (
                                  <div className="flex items-center justify-center gap-1">
                                    <button
                                      onClick={saveInlineEditing}
                                      className="p-1 text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded cursor-pointer transition-colors"
                                      title="Salvar"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => setEditingItemId(null)}
                                      className="p-1 text-rose-800 bg-rose-100 hover:bg-rose-200 border border-rose-350 rounded cursor-pointer transition-colors"
                                      title="Cancelar"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                    <button
                                      onClick={() => startEditingMode(item)}
                                      className="p-1 text-indigo-750 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer transition-colors"
                                      title="Editar nome/preço completo"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteItem(item.id)}
                                      className="p-1 text-rose-750 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded cursor-pointer transition-colors"
                                      title="Excluir item da lista"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>

                  {/* Formato Lista Otimizado para Mobile (lg:hidden) */}
                  <div className="lg:hidden space-y-4 animate-in fade-in duration-200">
                    {(Object.entries(groupedActiveItemsMap) as Array<[string, typeof activeItems]>).map(([category, items]) => (
                      <div key={category} className="space-y-1.5">
                        {/* Header de Categoria Otimizado */}
                        <div className="bg-[#F2EFE8] px-3 py-1.5 rounded-lg border border-[#D9D7CE]/50 font-serif font-black text-[#4A4A35] text-[11px] uppercase tracking-wider flex items-center justify-between shadow-3xs">
                          <span className="flex items-center gap-1">📂 {category}</span>
                          <span className="text-[9px] font-sans font-extrabold bg-[#5A5A40] text-white px-2 py-0.2 rounded-full">
                            {items.length} {items.length === 1 ? 'item' : 'itens'}
                          </span>
                        </div>

                        {/* Lista de Linhas Otimizadas */}
                        <div className="divide-y divide-[#EBE9E0]/80 bg-white border border-[#EBE9E0] rounded-xl overflow-hidden shadow-3xs">
                          {items.map(item => (
                            <div 
                              key={item.id} 
                              className={`p-2.5 transition-all flex flex-col gap-2 ${
                                item.checked 
                                  ? 'bg-[#EBF5EC]/40 text-slate-500' 
                                  : item.notAvailable 
                                    ? 'bg-rose-50/30 text-rose-900/60' 
                                    : 'bg-white hover:bg-[#F9F8F4]'
                              }`}
                            >
                              {/* Linha Principal: Checkbox + Ação Rápida + Nome + Ações */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 shrink-0">
                                  {/* Checkbox de seleção para ações múltiplas */}
                                  <input
                                    type="checkbox"
                                    checked={item.selected || false}
                                    onChange={() => handleToggleSelectItem(item.id)}
                                    className="cursor-pointer accent-[#5A5A40] w-4 h-4 rounded border-[#D9D7CE]"
                                    title="Selecionar"
                                  />

                                  {/* Botões táteis de Comprado / Falta (Apenas no modo compras) */}
                                  {subTab === 'shopping' && (
                                    <div className="flex items-center gap-1">
                                      {/* Comprado */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const newChecked = !item.checked;
                                          handleUpdateItemProperty(item.id, 'checked', newChecked);
                                          if (newChecked) {
                                            handleUpdateItemProperty(item.id, 'notAvailable', false);
                                          }
                                        }}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer border active:scale-95 ${
                                          item.checked 
                                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs' 
                                            : 'bg-[#F2EFE8] text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 border-[#D9D7CE]'
                                        }`}
                                        title={item.checked ? 'No carrinho' : 'Marcar comprado'}
                                      >
                                        <Check className="w-4 h-4 stroke-[3px]" />
                                      </button>

                                      {/* Falta / Não disponível */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const newNotAvail = !item.notAvailable;
                                          handleUpdateItemProperty(item.id, 'notAvailable', newNotAvail);
                                          if (newNotAvail) {
                                            handleUpdateItemProperty(item.id, 'checked', false);
                                          }
                                        }}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer border active:scale-95 ${
                                          item.notAvailable 
                                            ? 'bg-rose-600 text-white border-rose-700 shadow-3xs' 
                                            : 'bg-[#F2EFE8] text-slate-500 hover:bg-rose-50 hover:text-rose-700 border-[#D9D7CE]'
                                        }`}
                                        title={item.notAvailable ? 'Marcado como em falta' : 'Marcar não disponível'}
                                      >
                                        <Ban className="w-3.5 h-3.5 stroke-[2.5px]" />
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Nome do Produto e Categoria */}
                                <div className="min-w-0 flex-1 px-1">
                                  <span className={`font-bold text-xs sm:text-sm text-[#3D3D3D] block leading-tight truncate ${
                                    item.checked ? 'line-through text-slate-450 opacity-70' : ''
                                  } ${item.notAvailable ? 'line-through text-rose-800/60 decoration-red-600 decoration-2' : ''}`}>
                                    {item.name}
                                  </span>
                                  <span className="text-[9px] uppercase tracking-wider text-[#8C8A7B] block font-semibold leading-tight mt-0.5">
                                    {item.category}
                                  </span>
                                </div>

                                {/* Ações de Edição e Exclusão */}
                                {editingItemId !== item.id && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => startEditingMode(item)}
                                      className="p-1.5 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg cursor-pointer transition-colors"
                                      title="Editar"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteItem(item.id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                                      title="Excluir"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Modo Edição Inline Aberto */}
                              {editingItemId === item.id ? (
                                <div className="bg-[#F9F8F4] p-3 rounded-xl border border-[#D9D7CE] space-y-2 mt-1 animate-in fade-in duration-150">
                                  <div className="space-y-1">
                                    <label className="text-[10px] uppercase font-bold text-[#8C8A7B]">Nome do Produto</label>
                                    <input
                                      type="text"
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      className="w-full px-2.5 py-1.5 bg-white border border-[#D9D7CE] rounded-lg text-xs font-bold focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                                      placeholder="Nome do produto"
                                    />
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-[#8C8A7B]">Categoria</label>
                                      <select
                                        value={editCategory}
                                        onChange={(e) => setEditCategory(e.target.value)}
                                        className="w-full px-2 py-1.5 bg-white border border-[#D9D7CE] rounded-lg text-xs focus:ring-1 focus:ring-[#7A8F7A] outline-none cursor-pointer"
                                      >
                                        {categories.map(c => (
                                          <option key={c} value={c}>{c}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-[#8C8A7B]">V. Unit (R$)</label>
                                      <PriceInput
                                        value={editPrice}
                                        onChange={(val) => setEditPrice(val)}
                                        autoFocus
                                        className="w-full px-2.5 py-1.5 bg-white border border-[#D9D7CE] rounded-lg text-xs font-mono font-bold text-right focus:ring-1 focus:ring-[#7A8F7A] outline-none"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={saveInlineEditing}
                                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                                    >
                                      Salvar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingItemId(null)}
                                      className="px-3 py-1.5 bg-white border border-[#D9D7CE] text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                /* Linha Compacta de Ajuste de Quantidade, Preço Unitário e Subtotal */
                                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#F2EFE8] text-xs">
                                  {/* Qtd Stepper */}
                                  <div className="flex items-center gap-1 bg-[#F2EFE8]/80 border border-[#D9D7CE]/40 px-1.5 py-0.5 rounded-lg shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateItemProperty(item.id, 'quantity', Math.max(1, item.quantity - 1))}
                                      className="w-6 h-6 rounded bg-white text-slate-800 border border-[#D9D7CE]/30 font-black text-xs flex items-center justify-center active:scale-95 shadow-3xs cursor-pointer"
                                      title="Diminuir"
                                    >
                                      -
                                    </button>
                                    <span className="font-extrabold text-xs font-mono px-1.5 text-slate-900 min-w-[20px] text-center">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateItemProperty(item.id, 'quantity', item.quantity + 1)}
                                      className="w-6 h-6 rounded bg-white text-slate-800 border border-[#D9D7CE]/30 font-black text-xs flex items-center justify-center active:scale-95 shadow-3xs cursor-pointer"
                                      title="Aumentar"
                                    >
                                      +
                                    </button>
                                  </div>

                                  {/* Preço Unitário com Teclado Numérico Grande no Mobile */}
                                  <div className="flex items-center gap-1 font-mono">
                                    <span className="text-[10px] text-[#8C8A7B] font-bold">R$</span>
                                    <PriceInput
                                      value={item.unitPrice}
                                      onChange={(val) => handleUpdateItemProperty(item.id, 'unitPrice', val)}
                                      className="w-20 bg-white border border-[#D9D7CE] focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] text-right font-black py-1 px-1.5 rounded-lg text-xs font-mono outline-none shadow-3xs"
                                      placeholder="0,00"
                                    />
                                  </div>

                                  {/* Subtotal */}
                                  <div className="text-right shrink-0">
                                    <span className="text-[9px] uppercase font-bold text-[#8C8A7B] block leading-none">Subtotal</span>
                                    <span className="font-black font-mono text-slate-800 text-xs sm:text-sm block mt-0.5">
                                      R$ {item.subtotal.toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* GRAND TOTAL SUMMARY COUNTER TAB */}
            <div className="border-t border-[#F2EFE8] pt-3 mt-auto shrink-0 space-y-2 pb-1 bg-white">
              {subTab === 'prelist' ? (
                /* PRE-LIST SIMPLIFIED TOTALIZERS: Linhas, Qtd de itens, Total Estimado */
                <div className="grid grid-cols-3 gap-1 px-1 text-center">
                  <div className="bg-[#F9F8F4]/80 border border-[#EBE9E0]/70 py-2 px-2 rounded-lg flex flex-col justify-center">
                    <span className="text-[8px] uppercase font-black text-[#8C8A7B] leading-tight block">Linhas</span>
                    <p className="font-mono text-xs font-black text-[#5A5A40] mt-0.5 leading-tight">
                      {activeItems.length}
                    </p>
                  </div>
                  <div className="bg-[#F9F8F4]/80 border border-[#EBE9E0]/70 py-2 px-2 rounded-lg flex flex-col justify-center">
                    <span className="text-[8px] uppercase font-black text-[#8C8A7B] leading-tight block">Qtd de Itens</span>
                    <p className="font-mono text-xs font-black text-[#5A5A40] mt-0.5 leading-tight">
                      {activeItems.reduce((sum, item) => sum + item.quantity, 0)}
                    </p>
                  </div>
                  <div className="bg-[#5A5A40] text-amber-300 py-2 px-2 rounded-lg border border-[#4A4A33]/25 shadow-4xs flex flex-col justify-center animate-in fade-in duration-255">
                    <span className="text-[8px] uppercase font-black text-white/90 leading-tight block">Total Estimado</span>
                    <p className="font-mono text-xs font-extrabold mt-0.5 leading-tight">
                      R$ {activeGrandTotal.toFixed(2)}
                    </p>
                  </div>
                </div>
              ) : (
                /* SHOPPING COMPLETE METRICS: Estojado, Pendente, Total Estimado */
                <div className="grid grid-cols-3 gap-1 px-1 text-center animate-in fade-in duration-200">
                  <div className="bg-[#F9F8F4]/80 border border-[#EBE9E0]/70 py-1 px-2 rounded-lg flex flex-col justify-center">
                    <span className="text-[8px] uppercase font-black text-[#8C8A7B] leading-tight">Estojado / Riscado</span>
                    <p className="font-mono text-xs font-black text-emerald-850 leading-tight">
                      R$ {activeCheckedTotal.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-[#F9F8F4]/80 border border-[#EBE9E0]/70 py-1 px-2 rounded-lg flex flex-col justify-center">
                    <span className="text-[8px] uppercase font-black text-[#8C8A7B] leading-tight">Restante Pendente</span>
                    <p className="font-mono text-xs font-black text-[#C1664A] leading-tight">
                      R$ {activeUncheckedTotal.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-[#5A5A40] text-amber-300 py-1 px-2 rounded-lg border border-[#4A4A33]/25 shadow-4xs flex flex-col justify-center">
                    <span className="text-[8px] uppercase font-black text-white/90 leading-tight">Total Estimado</span>
                    <p className="font-mono text-xs font-extrabold leading-tight">
                      R$ {activeGrandTotal.toFixed(2)}
                    </p>
                  </div>
                </div>
              )}

              {/* Counts metrics requested for the totalizer - ONLY in shopping mode */}
              {subTab === 'shopping' && activeItems.length > 0 && (
                <div className="bg-[#F9F8F4]/60 border border-[#EBE9E0]/60 p-1.5 rounded-lg text-[9px] text-[#4A4A35] animate-in fade-in duration-150">
                  <div className="flex flex-wrap items-center justify-between gap-1 pb-1 mb-1 border-b border-[#D9D7CE]/30">
                    <span className="font-bold text-[#8C8A7B] text-[8px] uppercase">Métricas Físicas do Carrinho</span>
                    <span className="font-black text-slate-700 text-[8.5px]">
                      {activeItems.filter(i => i.checked || i.notAvailable).length} de {activeItems.length} Resolvidos ({Math.round(((activeItems.filter(i => i.checked || i.notAvailable).length) / activeItems.length) * 100)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-center gap-1 leading-tight">
                    <div className="flex-1">
                      <span className="text-[#8C8A7B] text-[7.5px] uppercase font-semibold block">Total Planejado</span>
                      <span className="font-mono text-xs font-bold text-[#5A5A40]">
                        {activeItems.reduce((sum, item) => sum + item.quantity, 0)} <span className="text-[8px] text-[#8C8A7B]">un</span>
                      </span>
                    </div>
                    <div className="w-[1px] h-6 bg-[#D9D7CE]/40"></div>
                    <div className="flex-1">
                      <span className="text-emerald-800 text-[7.5px] uppercase font-semibold block">✓ Riscados (Comprado)</span>
                      <span className="font-mono text-xs font-bold text-emerald-800">
                        {activeItems.filter(i => i.checked).reduce((sum, item) => sum + item.quantity, 0)} <span className="text-[8px] text-emerald-600/70">un</span>
                      </span>
                    </div>
                    <div className="w-[1px] h-6 bg-[#D9D7CE]/40"></div>
                    <div className="flex-1">
                      <span className="text-rose-800 text-[7.5px] uppercase font-semibold block">🚫 Indisponível</span>
                      <span className="font-mono text-xs font-bold text-rose-800">
                        {activeItems.filter(i => i.notAvailable).reduce((sum, item) => sum + item.quantity, 0)} <span className="text-[8px] text-rose-500/70">un</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Conclude Action */}
              {subTab === 'shopping' && (
                <div className="space-y-1.5">
                  {!isListComplete && activeItems.length > 0 && (
                    <p className="text-[9.5px] text-[#A64A2F] font-bold text-center bg-[#A64A2F]/5 py-1 px-3 rounded-lg border border-[#A64A2F]/15 leading-relaxed">
                      💡 Dica: Você ainda tem itens pendentes na lista ativa. É possível Finalizar Compra mesmo assim clicando no botão abaixo!
                    </p>
                  )}
                  {activeItems.length === 0 && (
                    <p className="text-[10px] text-slate-500 font-bold text-center bg-slate-100 py-1.5 px-3 rounded-lg border border-slate-200">
                      🛍️ Adicione produtos ao carrinho para poder iniciar e fechar compras.
                    </p>
                  )}
                  <button
                    onClick={handleConcludePurchase}
                    disabled={activeItems.length === 0}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                      activeItems.length > 0
                        ? 'bg-[#5A5A40] hover:bg-[#4A4A35] text-white hover:shadow-md'
                        : 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-65'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Finalizar Compra</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
        </div>
      ) : (
        /* HISTORY TAB LAYOUT: Lists all completed/logged entries with totals */
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Mobile Tab-Switcher for History List vs Receipt */}
          {selectedHistory && (
            <div className="lg:hidden flex bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE] gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setMobileHistoryPanel('list')}
                className={`flex-1 py-3 px-4 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  mobileHistoryPanel === 'list'
                    ? 'bg-[#5A5A40] text-white shadow-3xs'
                    : 'text-[#8C8A7B] hover:text-[#5A5A40] active:scale-95'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Histórico</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileHistoryPanel('detail')}
                className={`flex-1 py-3 px-4 text-xs font-black uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  mobileHistoryPanel === 'detail'
                    ? 'bg-[#5A5A40] text-white shadow-3xs'
                    : 'text-[#8C8A7B] hover:text-[#5A5A40] active:scale-95'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Cupom Selecionado</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Timeline of historical spent metrics (Col 7) */}
            <div className={`lg:col-span-7 bg-white border border-[#EBE9E0] rounded-2xl p-5 shadow-3xs flex flex-col h-[600px] ${selectedHistory && mobileHistoryPanel === 'detail' ? 'hidden lg:flex' : 'flex'}`}>
            <div className="border-b border-[#F2EFE8] pb-3 mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-serif font-black text-[#4A4A35] uppercase tracking-wider flex items-center gap-1.5">
                  <History className="w-4 h-4 text-[#5A5A40]" />
                  Histórico de Compras Realizadas
                </h2>
                <p className="text-[11px] text-[#8C8A7B]">
                  Veja o registro detalhado de todas as compras domésticas finalizadas.
                </p>
              </div>

              {historyList.length > 0 && (
                <button
                  onClick={() => {
                    if (safeConfirm('Atenção: deseja realmente resetar as faturas registradas em seu histórico local do navegador?')) {
                      setHistoryList([]);
                      setSelectedHistory(null);
                    }
                  }}
                  className="text-[10px] text-rose-700 font-extrabold hover:underline cursor-pointer"
                >
                  Limpar Histórico Local
                </button>
              )}
            </div>

            {/* List transactions histories */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 scrollbar-thin">
              {historyList.length === 0 ? (
                <div className="text-center py-24 text-[#8C8A7B] bg-[#F9F8F4]/30 rounded-2xl border border-dashed border-[#D9D7CE] space-y-2">
                  <ShoppingBag className="w-12 h-12 text-[#D9D7CE] mx-auto opacity-70" />
                  <p className="text-xs italic">Nenhuma compra finalizada gravada.</p>
                  <p className="text-[11px] max-w-[320px] mx-auto text-[#8C8A7B]">
                    Quando você preencher as quantidades e preços no carrinho e clicar no botão "Concluir Compra", o resumo correspondente constará aqui para auditorias rápidas de despesas e variações de preços!
                  </p>
                </div>
              ) : (
                historyList.map(hist => (
                  <div
                    key={hist.id}
                    onClick={() => {
                      setSelectedHistory(hist);
                      setMobileHistoryPanel('detail');
                    }}
                    className={`p-4 bg-[#F9F8F4] hover:bg-[#F2EFE8] border rounded-xl transition-all flex items-center justify-between gap-4 cursor-pointer relative group ${
                      selectedHistory?.id === hist.id ? 'border-[#5A5A40] bg-[#F2EFE8] ring-1 ring-[#5A5A40]' : 'border-[#EBE9E0]'
                    }`}
                  >
                    <div className="space-y-1 overflow-hidden flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#3D3D3D] text-sm truncate">{hist.name}</span>
                        <span className="bg-[#7A8F7A]/20 text-[#526352] text-[9px] px-1.5 py-0.2 rounded border border-[#7A8F7A]/35 shrink-0 flex items-center gap-1">
                          <Store className="w-2.5 h-2.5" />
                          {hist.location}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-[#8C8A7B]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#5A5A40]" />
                          Criada: {hist.createdAt.split('-').reverse().join('/')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#5A5A40]" />
                          Conclusão: {hist.completedAt.split('-').reverse().join('/')}
                        </span>
                        <span className="bg-slate-200 text-slate-800 font-bold px-1 rounded-sm text-[8px] uppercase">
                          {hist.items.length} itens cadastrados
                        </span>
                        {hist.buyerName && (
                          <span className="bg-[#5A5A40]/10 text-[#5A5A40] font-black px-1.5 py-0.2 rounded-sm text-[8px] uppercase flex items-center gap-0.5 shrink-0">
                            👤 {hist.buyerName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-3">
                      <div>
                        <span className="block text-[9px] uppercase text-[#8C8A7B] font-bold leading-none">Total Gasto</span>
                        <span className="font-mono text-sm font-black text-slate-800 block mt-0.5">
                          R$ {hist.totalAmount.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={(e) => handleDeleteHistoryItem(hist.id, e)}
                          className="p-1 px-1.5 rounded text-rose-800 hover:bg-rose-100/60 border border-transparent hover:border-rose-200 bg-white transition-all cursor-pointer"
                          title="Excluir do Histórico"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[8px] text-[#7A8F7A] uppercase font-black">Ver Recibo →</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* DETAILED RECEIPT DIALOG: Inspected historic selection (Col 5) */}
          <div className={`lg:col-span-5 bg-white border border-[#EBE9E0] rounded-2xl p-5 shadow-3xs flex flex-col h-[600px] ${selectedHistory && mobileHistoryPanel === 'list' ? 'hidden lg:flex' : 'flex'}`}>
            {selectedHistory ? (
              <div className="h-full flex flex-col justify-between">
                {/* Back button on mobile */}
                <button
                  type="button"
                  onClick={() => setMobileHistoryPanel('list')}
                  className="lg:hidden flex items-center gap-1.5 text-xs font-black uppercase text-[#5A5A40] bg-[#F2EFE8] py-2 px-3.5 rounded-lg border border-[#D9D7CE] active:scale-95 transition-all mb-3.5 cursor-pointer self-start"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#5A5A40] stroke-[3px]" />
                  <span>Voltar ao Histórico</span>
                </button>

                <div className="border-b border-[#F2EFE8] pb-3 mb-4 flex items-center justify-between shrink-0">
                  <div>
                    <span className="text-[10px] uppercase font-black text-[#7A786B]">Detalhamento Digital de Cupom</span>
                    <h3 className="text-sm font-serif font-black text-[#4A4A35] uppercase tracking-wider truncate">
                      {selectedHistory.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      // Reuse
                      handleReuseHistoryList(selectedHistory);
                    }}
                    className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white py-1 px-2.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer"
                    title="Editar compras usando esta lista como modelo"
                  >
                    Reutilizar Itens
                  </button>
                </div>

                {/* Info block */}
                <div className="bg-[#F9F8F4] border border-[#EBE9E0] rounded-xl p-3 text-xs space-y-1.5 shrink-0 mb-3">
                  <div className="flex justify-between">
                    <span className="text-[#8C8A7B]">Supermercado / Local:</span>
                    <span className="font-semibold text-slate-800">{selectedHistory.location}</span>
                  </div>
                  {selectedHistory.buyerName && (
                    <div className="flex justify-between">
                      <span className="text-[#8C8A7B]">Responsável:</span>
                      <span className="font-semibold text-slate-800">👤 {selectedHistory.buyerName}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#8C8A7B]">Data de Criação:</span>
                    <span className="font-mono">{selectedHistory.createdAt.split('-').reverse().join('/')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C8A7B]">Data de Conclusão:</span>
                    <span className="font-mono">{selectedHistory.completedAt.split('-').reverse().join('/')}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#D9D7CE]/30 pt-1.5">
                    <span className="text-[#8C8A7B]">Total de Volumes:</span>
                    <span className="font-mono font-bold text-slate-800">{selectedHistory.totalItems} volumes</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-serif pt-1">
                    <span className="text-[#5A5A40] font-black uppercase tracking-wider">Valor Líquido:</span>
                    <span className="font-mono text-base font-black text-[#C1664A]">R$ {selectedHistory.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                {/* Items grid details */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-1 scrollbar-thin">
                  <span className="text-[9px] uppercase font-black text-[#7A786B] block mb-1">Itens Adquiridos</span>
                  {selectedHistory.items.map((item, id) => (
                    <div key={id} className={`flex justify-between items-center text-xs py-1 border-b border-[#F2EFE8]/75 ${item.checked ? 'text-slate-500 font-medium' : 'text-slate-900 font-bold'}`}>
                      <div className="truncate max-w-[180px]">
                        <span className="font-bold text-slate-800">{item.quantity}x</span> {item.name}
                        <span className="block text-[8px] uppercase tracking-wider text-[#8C8A7B] leading-none mt-0.5">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-right shrink-0 font-mono">
                        <span className="text-[#8C8A7B] text-[9px]">R$ {item.unitPrice.toFixed(2)}/un</span>
                        <span className="block font-black text-slate-700">R$ {item.subtotal.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* WhatsApp Re-Share at bottom */}
                <div className="border-t border-[#F2EFE8] pt-3 mt-3 shrink-0">
                  <button
                    onClick={() => {
                      const grandTotal = selectedHistory.totalAmount;
                      let text = `🛒 *CUPOM DE RECONCILIAÇÃO: ${selectedHistory.name.toUpperCase()}*\n`;
                      text += `📍 *Local:* ${selectedHistory.location}\n`;
                      text += `📅 *Finalizada em:* ${selectedHistory.completedAt.split('-').reverse().join('/')}\n`;
                      text += `────────────────────\n\n`;
                      selectedHistory.items.forEach(item => {
                        text += `• *${item.quantity}x* ${item.name} (R$ ${item.unitPrice.toFixed(2)} / R$ ${item.subtotal.toFixed(2)})\n`;
                      });
                      text += `────────────────────\n`;
                      text += `💰 *TOTAL EFETIVO: R$ ${grandTotal.toFixed(2)}*\n\n`;
                      text += `_Cupom salvo no Histórico Personal Control Finance_`;
                      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                    }}
                    className="w-full bg-[#25D366] hover:bg-emerald-600 text-white font-black uppercase text-[11px] tracking-wider py-2 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartilhar Cupom p/ Whatsapp</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center items-center text-center text-[#8C8A7B] py-16 space-y-3 bg-[#F9F8F4]/30 rounded-2xl border border-dashed border-[#D9D7CE]">
                <FileText className="w-12 h-12 text-[#D9D7CE]" />
                <p className="text-xs italic">Nenhum cupom selecionado.</p>
                <p className="text-[10px] max-w-[200px]">
                  Selecione uma compra da linha de tempo do histórico ao lado para inspecionar os itens arrolados, quantidades e subvalores.
                </p>
              </div>
            )}
          </div>

        </div>
        </div>
      )}

      {/* Selector Modal for Saved Pre-lists */}
      {isLoadModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-[#EBE9E0] rounded-2xl p-5 shadow-2xl max-w-md w-full max-h-[85vh] flex flex-col space-y-4 animate-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F2EFE8] pb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#5A5A40]" />
                <div>
                  <h3 className="font-serif font-black text-sm text-[#4A4A35]">
                    Carregar Pré-Lista
                  </h3>
                  <p className="text-[10px] text-[#8C8A7B]">
                    Escolha uma das listas salvas abaixo para restaurar
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsLoadModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F2EFE8] text-[#8C8A7B] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Pre-lists list */}
            <div className="overflow-y-auto pr-1 space-y-3 flex-[#1] min-h-[200px] max-h-[50vh]">
              {savedPreLists.length === 0 ? (
                <div className="text-center py-10 bg-[#F9F8F4]/50 rounded-xl border border-dashed border-[#D9D7CE] space-y-2">
                  <p className="text-xs italic text-[#8C8A7B]">Nenhuma pré-lista de mercado salva.</p>
                </div>
              ) : (
                savedPreLists.map(list => (
                  <div
                    key={list.id}
                    onClick={() => handleSelectPreList(list)}
                    className="border border-[#EBE9E0] hover:border-[#5A5A40]/40 p-3.5 rounded-xl bg-[#F9F8F4]/30 hover:bg-[#F9F8F4] transition-all flex justify-between items-center cursor-pointer group shadow-3xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-serif font-black text-xs text-[#4A4A35] truncate group-hover:text-[#5A5A40] transition-colors">
                        {list.name}
                      </p>
                      
                      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[9px] text-[#8C8A7B] mt-1 font-sans font-medium">
                        <span className="flex items-center gap-0.5">
                          📅 {list.createdAt}
                        </span>
                        <span>
                          📦 {list.items.length} {list.items.length === 1 ? 'item' : 'itens'}
                        </span>
                        {list.buyerName && list.buyerName !== 'Não especificado' && (
                          <span>
                            👤 {list.buyerName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pl-2 shrink-0">
                      {/* Trash action to delete list */}
                      <button
                        onClick={(e) => handleDeleteSavedPreList(e, list.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all cursor-pointer"
                        title="Excluir pré-lista"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end pt-2 border-t border-[#F2EFE8]">
              <button
                type="button"
                onClick={() => setIsLoadModalOpen(false)}
                className="px-4 py-1.5 bg-[#F2EFE8] text-slate-700 hover:bg-[#D9D7CE]/50 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
