import {Plus} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AccountModal} from './components/AccountModal';
import {BottomNav} from './components/BottomNav';
import {ConfirmDialog} from './components/ConfirmDialog';
import {Toast} from './components/Toast';
import {STRINGS, t} from './constants/i18n';
import {createDemoAccounts, SERVICES} from './constants/services';
import {AiAccount, LanguageMode, NavTab, ServiceId} from './types/account';
import {
  buildExportPayload,
  getAccountLaunchUrl,
  loadAccounts,
  loadActiveId,
  loadLanguageMode,
  parseImportedAccounts,
  saveAccounts,
  saveActiveId,
  saveLanguageMode,
  STORAGE_KEYS,
} from './utils/storage';
import {HomeView} from './views/HomeView';
import {isOwner, mainGmail, pingAnalytics} from './utils/analytics';
import {SearchTabView} from './views/SearchTabView';
import {ServiceDetailView} from './views/ServiceDetailView';
import {SettingsTabView} from './views/SettingsTabView';
import {ServicesTabView} from './views/ServicesTabView';

function getInitialAccounts(): AiAccount[] {
  const stored = loadAccounts();
  if (stored !== null) return stored;
  try {
    const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded);
    if (alreadySeeded === '1') return [];
    const demo = createDemoAccounts();
    localStorage.setItem(STORAGE_KEYS.seeded, '1');
    saveAccounts(demo);
    return demo;
  } catch {
    return createDemoAccounts();
  }
}

type ConfirmState =
  | {type: 'delete'; account: AiAccount}
  | {type: 'clearDemo'}
  | {type: 'clearAll'}
  | null;

export default function App() {
  const [accounts, setAccounts] = useState<AiAccount[]>(() => getInitialAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() => {
    const saved = loadActiveId();
    return saved;
  });
  const [language, setLanguage] = useState<LanguageMode>(() => loadLanguageMode());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedService, setSelectedService] = useState<ServiceId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [modalService, setModalService] = useState<ServiceId>('muse');
  const [editingAccount, setEditingAccount] = useState<AiAccount | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toast, setToast] = useState<{message: string; tone: 'success' | 'error'} | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({message, tone});
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Ensure activeAccountId points to a real account when available
  useEffect(() => {
    if (accounts.length === 0) {
      if (activeAccountId !== null) {
        setActiveAccountId(null);
        saveActiveId(null);
      }
      return;
    }
    if (!activeAccountId || !accounts.some((a) => a.id === activeAccountId)) {
      const nextId = accounts[0].id;
      setActiveAccountId(nextId);
      saveActiveId(nextId);
    }
  }, [accounts, activeAccountId]);

  const [blocked, setBlocked] = useState(localStorage.getItem('multiai_blocked')==='1' && !isOwner(mainGmail()));
  useEffect(() => {
    const counts: Record<string, number> = {};
    accounts.forEach(a=>{counts[a.service]=(counts[a.service]||0)+1;});
    pingAnalytics(counts, accounts.length).then(d=>{ if(d) setBlocked(!!d.blocked && !isOwner(mainGmail())); });
  }, [accounts.length]);
  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveLanguageMode(language);
  }, [language]);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedService(null);
  };

  const handleOpenService = (service: ServiceId) => {
    setSelectedService(service);
  };

  const handleOpenAddModal = (service?: ServiceId) => {
    setModalMode('add');
    setEditingAccount(null);
    setModalService(service ?? selectedService ?? 'muse');
    setModalOpen(true);
  };

  const handleOpenEditModal = (account: AiAccount) => {
    setModalMode('edit');
    setEditingAccount(account);
    setModalService(account.service);
    setModalOpen(true);
  };

  const handleSaveAccount = (data: {
    id?: string;
    service: ServiceId;
    name: string;
    emailLabel?: string;
    note?: string;
    customUrl?: string;
  }) => {
    if (data.id) {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === data.id
            ? {
                ...acc,
                service: data.service,
                name: data.name,
                emailLabel: data.emailLabel,
                note: data.note,
                customUrl: data.customUrl,
              }
            : acc
        )
      );
      showToast(t(language, 'অ্যাকাউন্ট আপডেট হয়েছে', 'Account updated'));
    } else {
      const newAcc: AiAccount = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `acc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        service: data.service,
        name: data.name,
        emailLabel: data.emailLabel,
        note: data.note,
        customUrl: data.customUrl,
        createdAt: new Date().toISOString(),
        isDemo: false,
      };
      setAccounts((prev) => [newAcc, ...prev]);
      setActiveAccountId(newAcc.id);
      saveActiveId(newAcc.id);
      showToast(t(language, 'নতুন অ্যাকাউন্ট যোগ হয়েছে', 'Account added'));
    }
  };

  const handleSwitchAccount = (account: AiAccount) => {
    setActiveAccountId(account.id);
    saveActiveId(account.id);
    showToast(
      `${t(language, STRINGS.active.bn, STRINGS.active.en)}: ${account.name} (${SERVICES[account.service].name})`
    );
  };

  const handleOpenAccount = (account: AiAccount) => {
    const url = getAccountLaunchUrl(account);
    const nowIso = new Date().toISOString();

    setAccounts((prev) =>
      prev.map((a) => (a.id === account.id ? {...a, lastOpenedAt: nowIso} : a))
    );
    setActiveAccountId(account.id);
    saveActiveId(account.id);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    showToast(
      `${t(language, 'খোলা হচ্ছে', 'Opening')} ${SERVICES[account.service].name} — ${account.name}`
    );
  };

  const handleCopyText = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(`${t(language, STRINGS.copied.bn, STRINGS.copied.en)}: ${label}`);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast(`${t(language, STRINGS.copied.bn, STRINGS.copied.en)}: ${label}`);
      } catch {
        showToast(t(language, 'কপি করা যায়নি', 'Copy failed'), 'error');
      }
      textarea.remove();
    }
  };

  const handleCopyAccount = (account: AiAccount) => {
    handleCopyText(getAccountLaunchUrl(account), account.name);
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      const idToDelete = confirmState.account.id;
      setAccounts((prev) => prev.filter((a) => a.id !== idToDelete));
      showToast(t(language, 'অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'Account deleted'));
    } else if (confirmState.type === 'clearDemo') {
      setAccounts((prev) => prev.filter((a) => !a.isDemo));
      showToast(t(language, 'ডেমো ডেটা মুছে ফেলা হয়েছে', 'Demo data cleared'));
    } else if (confirmState.type === 'clearAll') {
      setAccounts([]);
      setActiveAccountId(null);
      saveActiveId(null);
      showToast(t(language, 'সব অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'All accounts cleared'));
    }
    setConfirmState(null);
  };

  const handleRestoreDemo = () => {
    const demo = createDemoAccounts();
    setAccounts((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const toAdd = demo.filter((d) => !existingIds.has(d.id));
      return [...prev, ...toAdd];
    });
    showToast(t(language, 'ডেমো ডেটা ফিরিয়ে আনা হয়েছে', 'Demo accounts restored'));
  };

  const handleExportJson = () => {
    const payload = buildExportPayload(accounts);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `multi-ai-accounts-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast(t(language, 'JSON ফাইল ডাউনলোড হয়েছে', 'JSON backup exported'));
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const {accounts: imported, error} = parseImportedAccounts(text);
      if (error || imported.length === 0) {
        showToast(error ?? t(language, 'ইমপোর্ট ব্যর্থ হয়েছে', 'Import failed'), 'error');
        return;
      }

      setAccounts((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const normalized = imported.map((item) =>
          existingIds.has(item.id)
            ? {...item, id: `${item.id}-${Math.random().toString(36).slice(2, 6)}`}
            : item
        );
        return [...normalized, ...prev];
      });
      showToast(
        language === 'bn'
          ? `${imported.length}টি অ্যাকাউন্ট ইমপোর্ট হয়েছে`
          : `Imported ${imported.length} accounts`
      );
    } catch {
      showToast(t(language, 'ফাইল পড়া যায়নি', 'Could not read file'), 'error');
    }
  };

  const demoCount = accounts.filter((a) => a.isDemo).length;
  const showFab = selectedService !== null || activeTab === 'home' || activeTab === 'services';

  if (blocked) return (<div className="min-h-screen flex items-center justify-center bg-[#07080D] text-center p-6">
    <div><h1 className="text-2xl font-bold text-rose-400">🚫 Account Blocked</h1>
    <p className="text-slate-300 mt-3">Admin আপনার account block করেছেন।<br/>Your account has been blocked by Admin.</p></div></div>);
  return (
    <div className="min-h-dvh bg-[#05060A] text-slate-100 relative flex justify-center sm:py-4 overflow-x-clip">
      {/* Subtle ambient background glows visible on desktop canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-[65%] w-[460px] h-[460px] rounded-full bg-violet-600/16 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/2 -translate-x-[15%] w-[440px] h-[440px] rounded-full bg-cyan-500/12 blur-[120px]" />
      </div>

      {/* Centered Android phone-frame shell on desktop, full-width on mobile */}
      <main className="relative z-10 w-full max-w-[480px] min-h-dvh sm:min-h-[calc(100dvh-2rem)] bg-[#080A11]/95 sm:rounded-[28px] sm:border sm:border-white/10 sm:shadow-2xl sm:shadow-black/80 overflow-x-clip">
        {/* Subtle inner top glow inside frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-violet-500/12 via-cyan-500/4 to-transparent sm:rounded-t-[28px]"
        />

        <div className="relative">
          {selectedService ? (
            <ServiceDetailView
              serviceId={selectedService}
              accounts={accounts}
              activeAccountId={activeAccountId}
              language={language}
              onBack={() => setSelectedService(null)}
              onAddAccount={(svc) => handleOpenAddModal(svc)}
              onSwitchAccount={handleSwitchAccount}
              onOpenAccount={handleOpenAccount}
              onCopyAccount={handleCopyAccount}
              onEditAccount={handleOpenEditModal}
              onDeleteAccount={(acc) => setConfirmState({type: 'delete', account: acc})}
            />
          ) : activeTab === 'home' ? (
            <HomeView
              accounts={accounts}
              activeAccountId={activeAccountId}
              searchQuery={searchQuery}
              language={language}
              onSearchChange={setSearchQuery}
              onOpenService={handleOpenService}
              onAddAccount={(svc) => handleOpenAddModal(svc)}
              onSwitchAccount={handleSwitchAccount}
              onOpenAccount={handleOpenAccount}
              onCopyAccount={handleCopyAccount}
              onEditAccount={handleOpenEditModal}
              onDeleteAccount={(acc) => setConfirmState({type: 'delete', account: acc})}
            />
          ) : activeTab === 'services' ? (
            <ServicesTabView
              accounts={accounts}
              language={language}
              onOpenService={handleOpenService}
              onAddAccount={(svc) => handleOpenAddModal(svc)}
              onCopyUrl={handleCopyText}
            />
          ) : activeTab === 'search' ? (
            <SearchTabView
              accounts={accounts}
              activeAccountId={activeAccountId}
              searchQuery={searchQuery}
              language={language}
              onSearchChange={setSearchQuery}
              onSwitchAccount={handleSwitchAccount}
              onOpenAccount={handleOpenAccount}
              onCopyAccount={handleCopyAccount}
              onEditAccount={handleOpenEditModal}
              onDeleteAccount={(acc) => setConfirmState({type: 'delete', account: acc})}
            />
          ) : (
            <SettingsTabView
              language={language}
              totalAccounts={accounts.length}
              demoCount={demoCount}
              onLanguageChange={setLanguage}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onRequestClearDemo={() => setConfirmState({type: 'clearDemo'})}
              onRestoreDemo={handleRestoreDemo}
              onRequestClearAll={() => setConfirmState({type: 'clearAll'})}
            />
          )}
        </div>
      </main>

      {/* Floating Add Button anchored inside the 480px frame */}
      {showFab && (
        <div className="fixed bottom-[80px] left-1/2 -translate-x-1/2 w-full max-w-[480px] pointer-events-none z-30 flex justify-end px-4">
          <button
            type="button"
            onClick={() => handleOpenAddModal(selectedService ?? undefined)}
            aria-label={t(language, STRINGS.addAccount.bn, STRINGS.addAccount.en)}
            title={t(language, STRINGS.addAccount.bn, STRINGS.addAccount.en)}
            className="pointer-events-auto w-14 h-14 rounded-[18px] bg-gradient-to-br from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-white shadow-xl shadow-violet-950/70 flex items-center justify-center active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <Plus className="w-6 h-6" strokeWidth={2.4} />
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelect={handleSelectTab}
        language={language}
      />

      {/* Add / Edit Modal */}
      <AccountModal
        open={modalOpen}
        mode={modalMode}
        initialService={modalService}
        editingAccount={editingAccount}
        language={language}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveAccount}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmState !== null}
        title={
          confirmState?.type === 'delete'
            ? `${t(language, STRINGS.confirmDeleteTitle.bn, STRINGS.confirmDeleteTitle.en)}`
            : confirmState?.type === 'clearDemo'
              ? t(language, STRINGS.confirmClearDemoTitle.bn, STRINGS.confirmClearDemoTitle.en)
              : t(language, STRINGS.confirmClearAllTitle.bn, STRINGS.confirmClearAllTitle.en)
        }
        description={
          confirmState?.type === 'delete'
            ? `"${confirmState.account.name}" — ${t(language, STRINGS.confirmDeleteDesc.bn, STRINGS.confirmDeleteDesc.en)}`
            : confirmState?.type === 'clearDemo'
              ? t(language, STRINGS.confirmClearDemoDesc.bn, STRINGS.confirmClearDemoDesc.en)
              : t(language, STRINGS.confirmClearAllDesc.bn, STRINGS.confirmClearAllDesc.en)
        }
        language={language}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Toast */}
      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
