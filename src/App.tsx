import {Plus} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AccountModal} from './components/AccountModal';
import {BottomNav} from './components/BottomNav';
import {ConfirmDialog} from './components/ConfirmDialog';
import {Toast} from './components/Toast';
import {STRINGS, t} from './constants/i18n';
import {loadCustomServices, saveCustomService, SERVICES} from './constants/services';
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
  sanitizeUrl,
} from './utils/storage';
import {HomeView} from './views/HomeView';
import {isOwner, pingAnalytics, syncBackup} from './utils/analytics';
import {watchGoogleUser, googleIdToken, type GoogleUser} from './utils/googleAuth';
import {GoogleLoginCard} from './components/GoogleLoginCard';
import {SearchTabView} from './views/SearchTabView';
import {ServiceDetailView} from './views/ServiceDetailView';
import {SettingsTabView} from './views/SettingsTabView';
import {ServicesTabView} from './views/ServicesTabView';

function getInitialAccounts(): AiAccount[] {
  // Fresh user starts empty. Old demo/test accounts are filtered in loadAccounts.
  return loadAccounts() ?? [];
}

type ConfirmState =
  | {type: 'delete'; account: AiAccount}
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

  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [, setCustomVersion] = useState(0);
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

  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null);
  useEffect(() => watchGoogleUser(setGoogleUser), []);
  const [blocked, setBlocked] = useState(localStorage.getItem('multiai_blocked')==='1');
  useEffect(() => {
    const counts: Record<string, number> = {};
    accounts.forEach(a=>{counts[a.service]=(counts[a.service]||0)+1;});
    pingAnalytics(counts, accounts.length).then(d=>{ if(d) setBlocked(!!d.blocked && !isOwner(googleUser?.email)); });
  }, [accounts.length, googleUser?.email]);
  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveLanguageMode(language);
  }, [language]);

  // Cloud backup: when Main Gmail is set, sync labels and restore missing ones.
  const backupTimer = useRef<number | null>(null);
  const [syncTick, setSyncTick] = useState(0);
  useEffect(() => { const f=()=>setSyncTick(v=>v+1); const iv=window.setInterval(f,30000); window.addEventListener('focus',f); return ()=>{window.clearInterval(iv);window.removeEventListener('focus',f);}; }, []);
  useEffect(() => {
    const gmail = googleUser?.email || '';
    if (!gmail.includes('@')) return;
    if (backupTimer.current) window.clearTimeout(backupTimer.current);
    backupTimer.current = window.setTimeout(async () => {
      let deleted: string[] = [];
      try { deleted = JSON.parse(localStorage.getItem('multiai_deleted_ids') || '[]'); } catch {}
      const res = await syncBackup(
        gmail,
        await googleIdToken(),
        accounts.map((a, i) => ({id: a.id, name: a.name, email: a.emailLabel || '', service: a.service, slot: i})),
        deleted,
        loadCustomServices(),
      );
      if (!res) return;
      (res.customs || []).forEach((c: any) => { if (c && c.name && c.url) saveCustomService({id: c.id || String(c.name).toLowerCase().replace(/[^a-z0-9]+/g,'-'), name: c.name, url: c.url, letter: c.letter || c.initial || String(c.name).slice(0,1)}); });
      const deletedSet = new Set([...(res.deleted || []), ...deleted]);
      setAccounts((prev) => {
        const ids = new Set(prev.map((a) => a.id));
        const restored: AiAccount[] = (res.accounts || [])
          .filter((a) => a.id && a.name && a.service && !ids.has(a.id) && !deletedSet.has(a.id) && !String(a.id).startsWith('demo-'))
          .map((a) => ({id: a.id, service: ({muse:'muse',claude:'claude',chatgpt:'chatgpt',gemini:'gemini'} as Record<string,string>)[String(a.service).toLowerCase()] || a.service, name: a.name, emailLabel: a.email || undefined, createdAt: new Date().toISOString(), isDemo: false}));
        const kept = prev.filter((a) => !deletedSet.has(a.id));
        return restored.length || kept.length !== prev.length ? [...kept, ...restored] : prev;
      });
      setCustomVersion((v) => v + 1);
    }, 800);
  }, [accounts, googleUser?.email, syncTick]);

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
      try {
        const del = JSON.parse(localStorage.getItem('multiai_deleted_ids') || '[]');
        localStorage.setItem('multiai_deleted_ids', JSON.stringify([...new Set([...del, idToDelete])].slice(-500)));
      } catch {}
      setAccounts((prev) => prev.filter((a) => a.id !== idToDelete));
      showToast(t(language, 'অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'Account deleted'));
    } else if (confirmState.type === 'clearAll') {
      setAccounts([]);
      setActiveAccountId(null);
      saveActiveId(null);
      showToast(t(language, 'সব অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'All accounts cleared'));
    }
    setConfirmState(null);
  };

  const handleAddCustomService = () => {
    const name = customName.trim();
    const url = sanitizeUrl(customUrlInput);
    if (!name || !url) {
      showToast(t(language, 'AI-এর নাম আর সঠিক link দাও', 'Enter AI name and a valid link'), 'error');
      return;
    }
    const id = 'custom-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    saveCustomService({id, name, url, letter: name.slice(0, 1).toUpperCase()});
    setCustomVersion((v) => v + 1);
    setCustomOpen(false); setCustomName(''); setCustomUrlInput('');
    setSelectedService(id);
    showToast(t(language, 'নতুন AI যোগ হয়েছে — এখন Add Account করো', 'AI added — now Add Account'));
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
              onAddCustomService={() => setCustomOpen(true)}
              googleUser={googleUser}
              onToast={showToast}
            />
          ) : activeTab === 'services' ? (
            <ServicesTabView
              accounts={accounts}
              language={language}
              onOpenService={handleOpenService}
              onAddAccount={(svc) => handleOpenAddModal(svc)}
              onCopyUrl={handleCopyText}
              onAddCustomService={() => setCustomOpen(true)}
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
              onLanguageChange={setLanguage}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onRequestClearAll={() => setConfirmState({type: 'clearAll'})}
              googleUser={googleUser}
              onToast={showToast}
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
              : t(language, STRINGS.confirmClearAllTitle.bn, STRINGS.confirmClearAllTitle.en)
        }
        description={
          confirmState?.type === 'delete'
            ? `"${confirmState.account.name}" — ${t(language, STRINGS.confirmDeleteDesc.bn, STRINGS.confirmDeleteDesc.en)}`
              : t(language, STRINGS.confirmClearAllDesc.bn, STRINGS.confirmClearAllDesc.en)
        }
        language={language}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {customOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm" onClick={() => setCustomOpen(false)}>
          <div className="w-full max-w-[480px] bg-[#0E111B] border border-white/10 rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-display font-semibold text-white">＋ Add AI / নতুন AI যোগ করো</h2>
            <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="AI-এর নাম / AI name"
              className="w-full rounded-[12px] bg-black/35 border border-white/10 px-3 py-2.5 text-sm text-white" />
            <input value={customUrlInput} onChange={(e) => setCustomUrlInput(e.target.value)} placeholder="Link — যেমন: https://example-ai.com" inputMode="url"
              className="w-full rounded-[12px] bg-black/35 border border-white/10 px-3 py-2.5 text-sm text-white" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setCustomOpen(false)} className="flex-1 min-h-[44px] rounded-[12px] bg-white/[0.06] text-sm text-slate-200">বাতিল / Cancel</button>
              <button type="button" onClick={handleAddCustomService} className="flex-1 min-h-[44px] rounded-[12px] bg-gradient-to-r from-violet-500 to-cyan-500 text-sm font-semibold text-white">যোগ করো / Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
