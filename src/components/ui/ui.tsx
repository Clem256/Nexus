import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Priority } from '../../types/types';

export function priorityLabel(p: string): string {
    return p.charAt(0) + p.slice(1).toLowerCase();
}

export function priorityTone(p: Priority): string {
    if (p === 'URGENT') return 'text-warn font-medium';
    if (p === 'HIGH') return 'text-ink font-medium';
    return 'text-faint';
}

export function useFlash(ms = 800): [boolean, () => void] {
    const [on, setOn] = useState(false);
    useEffect(() => {
        if (!on) return;
        const t = setTimeout(() => setOn(false), ms);
        return () => clearTimeout(t);
    }, [on, ms]);
    return [on, () => setOn(true)];
}

/** Thème : suit le système tant que l'utilisateur n'a pas choisi. */
export function useTheme(): ['light' | 'dark', () => void] {
    const read = (): 'light' | 'dark' => {
        const set = document.documentElement.dataset.theme;
        if (set === 'light' || set === 'dark') return set;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };
    const [theme, setTheme] = useState<'light' | 'dark'>(read);
    const toggle = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('nexus-theme', next); } catch { /* stockage indisponible */ }
        setTheme(next);
    };
    return [theme, toggle];
}

type Variant = 'solid' | 'line' | 'text' | 'danger' | 'warn';
const VARIANT: Record<Variant, string> = {
    solid: 'bg-ink text-paper hover:opacity-85',
    line: 'border border-line text-ink hover:bg-ink/5',
    text: 'text-mute hover:text-ink',
    danger: 'border border-line text-stop hover:bg-stop/10',
    warn: 'bg-warn text-paper hover:opacity-85',
};

export function Btn({ variant = 'line', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
    return (
        <button
            type="button"
            {...rest}
            className={`h-8 px-3 rounded inline-flex items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-40 disabled:pointer-events-none ${VARIANT[variant]} ${className}`}
        />
    );
}

export function Dot({ kind }: { kind: 'run' | 'warn' | 'off' }) {
    const c = kind === 'run' ? 'bg-run' : kind === 'warn' ? 'bg-warn' : 'bg-faint';
    return <span aria-hidden className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${c}`} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`w-9 h-5 rounded-full p-0.5 shrink-0 transition-colors ${checked ? 'bg-ink' : 'bg-line'}`}
        >
            <span className={`block w-4 h-4 rounded-full bg-paper transition-transform ${checked ? 'translate-x-4' : ''}`} />
        </button>
    );
}

export function Select({ value, onChange, options, className = '', label }: { value: string; onChange: (v: string) => void; options: { id: string; label: string }[]; className?: string; label?: string }) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`h-8 px-2 rounded border border-line bg-panel text-sm text-ink cursor-pointer focus:border-ink ${className}`}
        >
            {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
    );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number }[] }) {
    return (
        <div role="tablist" className="flex items-center gap-5 border-b border-line">
            {items.map((it) => (
                <button
                    key={it.id}
                    role="tab"
                    aria-selected={value === it.id}
                    type="button"
                    onClick={() => onChange(it.id)}
                    className={`-mb-px py-2 text-base border-b-2 transition-colors ${value === it.id ? 'border-ink text-ink font-medium' : 'border-transparent text-mute hover:text-ink'}`}
                >
                    {it.label}
                    {it.count !== undefined && <span className="ml-1.5 font-mono text-xs text-faint">{it.count}</span>}
                </button>
            ))}
        </div>
    );
}

/** Panneau latéral : s'ouvre à la demande de l'utilisateur, se ferme avec Échap. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        ref.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);
    return (
        <div className="fixed inset-0 z-40 flex justify-end">
            <div className="absolute inset-0 bg-ink/30 animate-fade" onClick={onClose} />
            <div ref={ref} tabIndex={-1} role="dialog" aria-label={title} className="relative w-full max-w-[600px] h-full bg-paper border-l border-line overflow-y-auto animate-slide outline-none">
                <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 w-8 h-8 rounded flex items-center justify-center text-mute hover:text-ink hover:bg-ink/5 z-10">
                    <X className="w-4 h-4" />
                </button>
                {children}
            </div>
        </div>
    );
}

export function Heading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-4 pb-2 border-b border-ink">
            <h2 className="text-lg font-semibold tracking-tight">{children}</h2>
            {aside && <div className="text-sm text-mute">{aside}</div>}
        </div>
    );
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="py-6 text-sm text-mute">{children}</p>;
}
