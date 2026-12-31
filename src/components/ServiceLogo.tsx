import {ServiceConfig} from '../types/account';

// Original service logo (same PNGs as Android app); letter fallback for custom AI.
export function ServiceLogo({svc, className = 'w-11 h-11 rounded-[14px]'}: {svc: ServiceConfig; className?: string}) {
  if (svc.logo) {
    return <img src={svc.logo} alt={svc.name} className={`${className} object-cover shrink-0 shadow-md shadow-black/30 bg-white`} loading="lazy" />;
  }
  return (
    <span className={`${className} bg-gradient-to-br ${svc.avatarBg} text-white font-display font-bold flex items-center justify-center shrink-0 shadow-md shadow-black/30`}>
      {svc.letter}
    </span>
  );
}
