import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNexus } from '../store/store';
import * as api from '../lib/api';
import { useSheet } from '../context/context';
import { Dot } from './ui/ui';

interface Item {
    id: string;
    label: string;
    hint?: string;
    kind: 'project' | 'page' | 'action';
    status?: 'run' | 'warn' | 'off';
    run: (mode: 'primary' | 'secondary' | 'details') => void;
}

export default function Palette({ onClose }: { onClose: () => void }) {
    const { projects, scan } = useNexus();
    const navigate = useNavigate();
    const sheet = useSheet();
    const [q, setQ] = useState('');
    const [idx, setIdx] = useState(0);
    const listRef = useRef<HTMLDivElement>(null);

    const items = useMemo<Item[]>(() => {
        const go = (to: string) => () => { navigate(to); onClose(); };
        const pr: Item[] = projects.map((p) => ({
            id: p.id, label: p.name, hint: p.path, kind: 'project',
            status: p.status === 'online' ? 'run' : p.status === 'conflict' ? 'warn' : 'off',
            run: (mode) => {
                if (mode === 'details') sheet.open(p.id);
                else if (mode === 'secondary') api.openInTerminal(p.id);
                else api.openInIde(p.id);
                onClose();
            },
        }));
        const pages: Item[] = [
            { id: 'p-home', label: 'Overview', kind: 'page', run: go('/') },
            { id: 'p-projects', label: 'Projects', kind: 'page', run: go('/projects') },
            { id: 'p-tasks', label: 'Tasks', kind: 'page', run: go('/tasks') },
            { id: 'p-ports', label: 'Ports', kind: 'page', run: go('/ports') },
            { id: 'p-settings', label: 'Settings', kind: 'page', run: go('/settings') },
        ];
        const actions: Item[] = [{ id: 'a-scan', label: 'Rescan workspace', kind: 'action', run: () => { scan(); onClose(); } }];
        return [...pr, ...pages, ...actions];
    }, [projects, navigate, onClose, scan, sheet]);

    const q1 = q.trim().toLowerCase();
    const shown = items.filter((i) => !q1 || `${i.label} ${i.hint ?? ''}`.toLowerCase().includes(q1));
    useEffect(() => setIdx(0), [q]);
    useEffect(() => { listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' }); }, [idx]);

    const onKey = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
        else if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, shown.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
        else if (e.key === 'Enter') { e.preventDefault(); shown[idx]?.run(e.altKey ? 'details' : e.shiftKey ? 'secondary' : 'primary'); }
    };

    const active = shown[idx];
    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4" onKeyDown={onKey}>
            <div className="absolute inset-0 bg-ink/40 animate-fade" onClick={onClose} />
            <div role="dialog" aria-label="Command palette" className="relative w-full max-w-[600px] rounded-lg border border-line bg-panel shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden animate-fade">
                <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Open a project, go to a page"
                    aria-label="Search"
                    className="w-full h-14 px-5 bg-transparent text-lg outline-none border-b border-line"
                />
                <div ref={listRef} className="max-h-[340px] overflow-y-auto py-1">
                    {shown.length === 0 && <p className="px-5 py-6 text-sm text-mute">Nothing matches “{q}”.</p>}
                    {shown.map((it, i) => (
                        <button
                            key={it.id}
                            type="button"
                            data-active={i === idx}
                            onMouseMove={() => setIdx(i)}
                            onClick={(e) => it.run(e.altKey ? 'details' : e.shiftKey ? 'secondary' : 'primary')}
                            className={`w-full flex items-center gap-3 px-5 py-2 text-left ${i === idx ? 'bg-ink/[0.06]' : ''}`}
                        >
                            <span className="w-3 flex justify-center">{it.status ? <Dot kind={it.status} /> : null}</span>
                            <span className="text-base">{it.label}</span>
                            {it.hint && <span className="font-mono text-xs text-faint truncate">{it.hint}</span>}
                            <span className="ml-auto text-xs text-faint">{it.kind === 'project' ? 'Project' : it.kind === 'page' ? 'Go to' : 'Action'}</span>
                        </button>
                    ))}
                </div>
                <div className="flex gap-5 px-5 py-2 border-t border-line text-xs text-mute">
                    {active?.kind === 'project' ? (
                        <>
                            <span><kbd className="font-mono">Enter</kbd> editor</span>
                            <span><kbd className="font-mono">Shift Enter</kbd> terminal</span>
                            <span><kbd className="font-mono">Alt Enter</kbd> details</span>
                        </>
                    ) : (
                        <span><kbd className="font-mono">Enter</kbd> select</span>
                    )}
                    <span className="ml-auto"><kbd className="font-mono">Esc</kbd> close</span>
                </div>
            </div>
        </div>
    );
}
