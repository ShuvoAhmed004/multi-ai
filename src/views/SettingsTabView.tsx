import {Download, Globe2, RotateCcw, ShieldCheck, Trash2, Upload} from 'lucide-react';
import {ChangeEvent, useEffect, useRef, useState} from 'react';
import {adminAction, fetchAdminStats, isOwner, mainGmail} from '../utils/analytics';
import {InfoGuide} from '../components/InfoGuide';
import {STRINGS, t} from '../constants/i18n';
import {LanguageMode} from '../types/account';
import {formatAccountCount} from '../utils/storage';

interface SettingsTabViewProps {
  language: LanguageMode;
  totalAccounts: number;
  demoCount: number;
  onLanguageChange: (mode: LanguageMode) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRequestClearDemo: () => void;
  onRestoreDemo: () => void;
  onRequestClearAll: () => void;
}

export function SettingsTabView({
  language,
  totalAccounts,
  demoCount,
  onLanguageChange,
  onExportJson,
  onImportJson,
  onRequestClearDemo,
  onRestoreDemo,
  onRequestClearAll,
}: SettingsTabViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [gmail, setGmail] = useState(mainGmail());
  const [admin, setAdmin] = useState<any>(null);
  const owner = isOwner(gmail);
  const loadAdmin = () => { if (isOwner(gmail)) fetchAdminStats(gmail).then(setAdmin).catch(() => setAdmin(null)); };
  useEffect(loadAdmin, [gmail]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  const langOptions: Array<{id: LanguageMode; label: string}> = [
    {id: 'both', label: 'বাংলা + EN'},
    {id: 'bn', label: 'বাংলা'},
    {id: 'en', label: 'English'},
  ];

  return (
    <div className="px-4 pt-5 pb-28 space-y-5 animate-view">
      <header>
        <h1 className="text-[22px] font-display font-bold text-white leading-tight">
          {t(language, STRINGS.navSettings.bn, STRINGS.navSettings.en)}
        </h1>
        <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
          {formatAccountCount(totalAccounts, language)}
        </p>
      </header>

      <section className="rounded-[20px] p-4 glass-surface space-y-3">
        <h2 className="text-sm font-display font-semibold text-white">Google Gmail</h2>
        <input value={gmail} onChange={(e)=>{setGmail(e.target.value);localStorage.setItem('multiai_main_gmail',e.target.value);}}
          placeholder="Main Gmail" className="w-full rounded-[12px] bg-black/35 border border-white/10 px-3 py-2.5 text-sm text-white" />
        {localStorage.getItem('multiai_free')==='1' && <p className="text-xs text-amber-300">👑 FREE Premium</p>}
      </section>
      {owner && (
        <section className="rounded-[20px] p-4 glass-surface space-y-3">
          <h2 className="text-sm font-display font-semibold text-white">👑 Admin Dashboard</h2>
          {!admin ? <p className="text-xs text-amber-300">Backend এখনো live হয়নি</p> : (<>
            <p className="text-xs text-slate-300">মোট user {admin.totalUsers} • আজ active {admin.todayActive} • App {admin.appUsers} • Web {admin.webUsers}</p>
            {(admin.users||[]).map((u:any)=>(
              <div key={u.installId} className="rounded-[14px] bg-white/[0.04] border border-white/8 p-3 space-y-2">
                <p className="text-sm text-white">{u.gmail||'Gmail login নাই'}</p>
                <p className="text-[11px] text-slate-400">{u.platform} • v{u.version} • {u.totalAccounts} account {u.blocked?'• 🚫 Blocked':''} {u.freePremium?'• 👑 Free Premium':''}</p>
                <div className="flex gap-2">
                  <button className="flex-1 rounded-[10px] bg-rose-600 text-white text-xs py-2" onClick={async()=>{await adminAction(gmail,u.installId,u.blocked?'unblock':'block');loadAdmin();}}>{u.blocked?'✓ Unblock':'🚫 Block'}</button>
                  <button className="flex-1 rounded-[10px] bg-violet-600 text-white text-xs py-2" onClick={async()=>{await adminAction(gmail,u.installId,u.freePremium?'unfree':'free');loadAdmin();}}>{u.freePremium?'Free বন্ধ':'👑 Free দাও'}</button>
                </div>
              </div>))}
          </>)}
          <button className="w-full rounded-[12px] bg-cyan-600 text-white text-xs py-2.5" onClick={loadAdmin}>↻ Refresh</button>
        </section>
      )}
      {/* Language toggle */}
      <section className="rounded-[20px] p-4 glass-surface space-y-3">
        <div className="flex items-center gap-2.5">
          <Globe2 className="w-4 h-4 text-cyan-300" />
          <h2 className="text-sm font-display font-semibold text-white">
            {t(language, STRINGS.language.bn, STRINGS.language.en)}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[14px] bg-black/35 border border-white/8">
          {langOptions.map((opt) => {
            const active = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                className={`min-h-[42px] rounded-[11px] text-xs font-semibold transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  active
                    ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-md shadow-violet-900/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-[20px] p-4 glass-surface space-y-2.5">
        <h2 className="text-sm font-display font-semibold text-white px-0.5">
          {t(language, STRINGS.dataManagement.bn, STRINGS.dataManagement.en)}
        </h2>

        <button
          type="button"
          onClick={onExportJson}
          className="w-full min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-white/[0.04] hover:bg-white/[0.09] border border-white/8 flex items-center gap-3 text-left transition-colors"
        >
          <span className="w-9 h-9 rounded-[11px] bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
            <Download className="w-4 h-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-white">
              {t(language, STRINGS.exportJson.bn, STRINGS.exportJson.en)}
            </span>
            <span className="block text-[11px] text-slate-400 truncate">
              {t(language, STRINGS.exportHint.bn, STRINGS.exportHint.en)}
            </span>
          </span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-white/[0.04] hover:bg-white/[0.09] border border-white/8 flex items-center gap-3 text-left transition-colors"
        >
          <span className="w-9 h-9 rounded-[11px] bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0">
            <Upload className="w-4 h-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-white">
              {t(language, STRINGS.importJson.bn, STRINGS.importJson.en)}
            </span>
            <span className="block text-[11px] text-slate-400 truncate">
              {t(language, STRINGS.importHint.bn, STRINGS.importHint.en)}
            </span>
          </span>
        </button>

        {demoCount > 0 ? (
          <button
            type="button"
            onClick={onRequestClearDemo}
            className="w-full min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-white/[0.04] hover:bg-amber-500/12 border border-white/8 hover:border-amber-400/25 flex items-center gap-3 text-left transition-colors"
          >
            <span className="w-9 h-9 rounded-[11px] bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-white">
                {t(language, STRINGS.clearDemo.bn, STRINGS.clearDemo.en)} ({demoCount})
              </span>
              <span className="block text-[11px] text-slate-400 truncate">
                {t(language, STRINGS.clearDemoHint.bn, STRINGS.clearDemoHint.en)}
              </span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRestoreDemo}
            className="w-full min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-white/[0.04] hover:bg-white/[0.09] border border-white/8 flex items-center gap-3 text-left transition-colors"
          >
            <span className="w-9 h-9 rounded-[11px] bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-white">
                {t(language, STRINGS.restoreDemo.bn, STRINGS.restoreDemo.en)}
              </span>
              <span className="block text-[11px] text-slate-400 truncate">
                Muse · Claude · ChatGPT · Gemini
              </span>
            </span>
          </button>
        )}

        {totalAccounts > 0 && (
          <button
            type="button"
            onClick={onRequestClearAll}
            className="w-full min-h-[48px] px-3.5 rounded-[14px] bg-rose-500/8 hover:bg-rose-500/18 border border-rose-400/20 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t(language, STRINGS.clearAll.bn, STRINGS.clearAll.en)}</span>
          </button>
        )}
      </section>

      {/* About section */}
      <section className="rounded-[20px] p-4 glass-surface space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[12px] bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-white font-display font-bold text-sm">
            M
          </div>
          <div>
            <h2 className="text-sm font-display font-semibold text-white">
              Multi AI
            </h2>
            <p className="text-[11px] text-slate-400">
              {t(language, STRINGS.appSubtitle.bn, STRINGS.appSubtitle.en)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-[14px] bg-white/[0.03] border border-white/6">
          <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          <p className="text-[11.5px] leading-relaxed text-slate-300">
            <span className="font-semibold text-white">
              {t(language, STRINGS.noPasswordNotice.bn, STRINGS.noPasswordNotice.en)}.
            </span>{' '}
            {t(language, STRINGS.noPasswordDetail.bn, STRINGS.noPasswordDetail.en)}
          </p>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          {language === 'bn'
            ? 'সব অ্যাকাউন্ট লেবেল শুধু আপনার এই ব্রাউজারের localStorage-এ সংরক্ষিত থাকে। কোনো এক্সটার্নাল সার্ভার বা লগইন প্রয়োজন নেই।'
            : language === 'en'
              ? 'All account labels stay strictly inside this browser’s localStorage. No external server, API key, or login required.'
              : 'সব লেবেল শুধু আপনার ব্রাউজারের localStorage-এ থাকে। All data stays locally in this browser — no backend or API key required.'}
        </p>
      </section>

      <InfoGuide language={language} compact />
    </div>
  );
}
