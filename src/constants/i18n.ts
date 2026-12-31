import {LanguageMode} from '../types/account';

export function t(mode: LanguageMode, bn: string, en: string): string {
  if (mode === 'bn') return bn;
  if (mode === 'en') return en;
  return `${bn} / ${en}`;
}

export function tShort(mode: LanguageMode, bn: string, en: string): string {
  if (mode === 'bn') return bn;
  if (mode === 'en') return en;
  return en;
}

export const STRINGS = {
  appSubtitle: {
    bn: 'মাল্টি-অ্যাকাউন্ট AI ম্যানেজার',
    en: 'Multi-Account AI Manager',
  },
  myAccounts: {
    bn: 'আমার অ্যাকাউন্ট',
    en: 'My Accounts',
  },
  totalAccounts: {
    bn: 'মোট অ্যাকাউন্ট',
    en: 'Total Accounts',
  },
  servicesLabel: {
    bn: 'সার্ভিসসমূহ',
    en: 'Services',
  },
  quickSwitch: {
    bn: 'কুইক সুইচ',
    en: 'Quick Switch',
  },
  recentAccounts: {
    bn: 'সাম্প্রতিক অ্যাকাউন্ট',
    en: 'Recent',
  },
  active: {
    bn: 'সক্রিয়',
    en: 'Active',
  },
  switchHere: {
    bn: 'সক্রিয় করুন',
    en: 'Set Active',
  },
  open: {
    bn: 'খুলুন',
    en: 'Open',
  },
  add: {
    bn: 'যোগ করুন',
    en: 'Add',
  },
  addAccount: {
    bn: 'নতুন অ্যাকাউন্ট যোগ করুন',
    en: 'Add Account',
  },
  editAccount: {
    bn: 'অ্যাকাউন্ট এডিট করুন',
    en: 'Edit Account',
  },
  save: {
    bn: 'সংরক্ষণ করুন',
    en: 'Save',
  },
  cancel: {
    bn: 'বাতিল',
    en: 'Cancel',
  },
  delete: {
    bn: 'মুছুন',
    en: 'Delete',
  },
  edit: {
    bn: 'এডিট',
    en: 'Edit',
  },
  copyLink: {
    bn: 'লিংক কপি',
    en: 'Copy Link',
  },
  copied: {
    bn: 'লিংক কপি হয়েছে',
    en: 'Link copied',
  },
  back: {
    bn: 'ফিরে যান',
    en: 'Back',
  },
  searchPlaceholder: {
    bn: 'নাম, ইমেইল, সার্ভিস বা নোট খুঁজুন...',
    en: 'Search name, email, service, or note...',
  },
  searchResults: {
    bn: 'খোঁজার ফলাফল',
    en: 'Search Results',
  },
  noResults: {
    bn: 'কোনো অ্যাকাউন্ট পাওয়া যায়নি',
    en: 'No matching accounts found',
  },
  noResultsHint: {
    bn: 'অন্য নাম, ইমেইল বা সার্ভিস দিয়ে চেষ্টা করুন।',
    en: 'Try another name, email label, or note.',
  },
  emptyServiceTitle: {
    bn: 'এখনো কোনো অ্যাকাউন্ট নেই',
    en: 'No accounts yet',
  },
  emptyServiceHint: {
    bn: 'লগআউট ছাড়াই সাজিয়ে রাখতে নিচের বাটন থেকে অ্যাকাউন্ট যোগ করুন।',
    en: 'Add your first account label to keep it organized without logging out.',
  },
  noPasswordNotice: {
    bn: 'পাসওয়ার্ড সংরক্ষণ করা হয় না',
    en: 'No password is stored',
  },
  noPasswordDetail: {
    bn: 'এটি শুধুমাত্র নাম, ইমেইল লেবেল এবং লিংক সাজিয়ে রাখে। কোনো পাসওয়ার্ড বা API কী চাওয়া বা সেভ করা হয় না।',
    en: 'Only labels, notes, and launch links are saved locally on this device. Never enter a password or API key.',
  },
  profileTipTitle: {
    bn: 'আলাদা লগইনের জন্য জরুরি তথ্য',
    en: 'Tip for separate logins',
  },
  profileTipBody: {
    bn: 'প্রতিটি অ্যাকাউন্টে একই সাথে আলাদা লগইন রাখতে আলাদা ব্রাউজার প্রোফাইল, প্রাইভেট উইন্ডো, অথবা Android WebView ব্যবহার করুন। এই ম্যানেজার লেবেল ও লিংক সাজিয়ে রাখে যাতে এখানে লগআউট ছাড়াই দ্রুত সুইচ করতে পারেন।',
    en: 'For truly separate active logins, use a separate browser profile, private window, or Android WebView per account. This manager keeps labels and links organized so switching here needs no logout.',
  },
  fieldService: {
    bn: 'AI সার্ভিস',
    en: 'AI Service',
  },
  fieldName: {
    bn: 'অ্যাকাউন্টের নাম *',
    en: 'Account Name *',
  },
  fieldNamePlaceholder: {
    bn: 'যেমন: Ahmed Main, Work, Study',
    en: 'e.g., Ahmed Main, Work, Study',
  },
  fieldEmail: {
    bn: 'ইমেইল লেবেল (ঐচ্ছিক)',
    en: 'Email Label (Optional)',
  },
  fieldEmailPlaceholder: {
    bn: 'শুধু চেনার জন্য: you@example.com',
    en: 'Label only: you@example.com',
  },
  fieldNote: {
    bn: 'নোট (ঐচ্ছিক)',
    en: 'Note (Optional)',
  },
  fieldNotePlaceholder: {
    bn: 'যেমন: অফিসের কাজ, পড়াশোনা, ভিডিও প্রজেক্ট',
    en: 'e.g., Client drafts, study notes',
  },
  fieldCustomUrl: {
    bn: 'কাস্টম ওপেন URL (ঐচ্ছিক)',
    en: 'Custom Open URL (Optional)',
  },
  fieldCustomUrlPlaceholder: {
    bn: 'খালি রাখলে ডিফল্ট সার্ভিস লিংক খুলবে',
    en: 'Leave blank to use default service URL',
  },
  demoLabel: {
    bn: 'ডেমো',
    en: 'Demo',
  },
  neverOpened: {
    bn: 'কখনো খোলা হয়নি',
    en: 'Not opened yet',
  },
  justNow: {
    bn: 'এইমাত্র',
    en: 'Just now',
  },
  navHome: {
    bn: 'হোম',
    en: 'Home',
  },
  navServices: {
    bn: 'সার্ভিস',
    en: 'Services',
  },
  navSearch: {
    bn: 'খুঁজুন',
    en: 'Search',
  },
  navSettings: {
    bn: 'সেটিংস',
    en: 'Settings',
  },
  language: {
    bn: 'ভাষা',
    en: 'Language',
  },
  langBoth: {
    bn: 'বাংলা + EN',
    en: 'Both',
  },
  langBn: {
    bn: 'বাংলা',
    en: 'বাংলা',
  },
  langEn: {
    bn: 'English',
    en: 'English',
  },
  dataManagement: {
    bn: 'ডেটা ম্যানেজমেন্ট',
    en: 'Data Management',
  },
  exportJson: {
    bn: 'JSON এক্সপোর্ট করুন',
    en: 'Export JSON',
  },
  exportHint: {
    bn: 'শুধুমাত্র লেবেল ও লিংক ডাউনলোড হবে',
    en: 'Downloads account labels & URLs only',
  },
  importJson: {
    bn: 'JSON ইমপোর্ট করুন',
    en: 'Import JSON',
  },
  importHint: {
    bn: 'আগের ব্যাকআপ ফাইল থেকে যোগ করুন',
    en: 'Merge accounts from a saved JSON backup',
  },
  clearDemo: {
    bn: 'ডেমো ডেটা মুছুন',
    en: 'Clear Demo Data',
  },
  clearDemoHint: {
    bn: 'শুধুমাত্র উদাহরণ হিসেবে দেওয়া ডেমো অ্যাকাউন্টগুলো মুছবে',
    en: 'Removes only seeded demo accounts',
  },
  restoreDemo: {
    bn: 'ডেমো ডেটা ফিরিয়ে আনুন',
    en: 'Restore Demo Data',
  },
  clearAll: {
    bn: 'সব অ্যাকাউন্ট মুছুন',
    en: 'Clear All Accounts',
  },
  about: {
    bn: 'অ্যাপ সম্পর্কে',
    en: 'About Multi AI',
  },
  confirmDeleteTitle: {
    bn: 'অ্যাকাউন্ট মুছবেন?',
    en: 'Delete account?',
  },
  confirmDeleteDesc: {
    bn: 'এটি আপনার ডিভাইসের তালিকা থেকে মুছে যাবে। আসল AI অ্যাকাউন্টে কোনো পরিবর্তন হবে না।',
    en: 'This removes the label from this device only. Your real AI account is untouched.',
  },
  confirmClearDemoTitle: {
    bn: 'ডেমো ডেটা মুছবেন?',
    en: 'Clear demo data?',
  },
  confirmClearDemoDesc: {
    bn: 'ডেমো হিসেবে যোগ করা সব অ্যাকাউন্ট মুছে যাবে। আপনার নিজস্ব যোগ করা অ্যাকাউন্ট ঠিক থাকবে।',
    en: 'Only the pre-loaded demo accounts will be removed. Your own accounts stay safe.',
  },
  confirmClearAllTitle: {
    bn: 'সব অ্যাকাউন্ট মুছবেন?',
    en: 'Clear all accounts?',
  },
  confirmClearAllDesc: {
    bn: 'এই ব্রাউজারে সেভ করা সব অ্যাকাউন্ট লেবেল স্থায়ীভাবে মুছে যাবে। চাইলে আগে JSON এক্সপোর্ট করে নিতে পারেন।',
    en: 'All saved account labels in this browser will be removed permanently. Export JSON first if needed.',
  },
  accountCountUnit: {
    bn: 'টি অ্যাকাউন্ট',
    en: 'accounts',
  },
  accountCountSingle: {
    bn: 'টি অ্যাকাউন্ট',
    en: 'account',
  },
  allServices: {
    bn: 'সব',
    en: 'All',
  },
} as const;
