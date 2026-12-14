import { Code, Terminal } from 'lucide-react';
import { useNexus } from '../store/store';
import * as api from './api';
import { Btn, Dot } from '../components/ui/ui';
import type { Project } from '../types/types';

function State({ p }: { p: Project }) {
    const { processes, resolveConflict, startProject } = useNexus();
    const collision = processes.find((x) => x.status === 'collision' && x.port === p.conflictPort);

    if (p.status === 'online') {
        return (
            <div className="flex items-center gap-2 text-sm">
                <Dot kind="run" /><span>Running</span><span className="font-mono text-xs text-mute">:{p.port}</span>
            </div>
        );
    }
    if (p.status === 'conflict') {
        return (
            <div className="flex flex-col gap-1.5 items-start">
                <div className="flex items-center gap-2 text-sm text-warn font-medium">
                    <Dot kind="warn" /><span>Conflict</span><span className="font-mono text-xs">:{p.conflictPort}</span>
                </div>
                <span className="text-xs text-mute">{collision ? `Used by ${collision.command.split(' / ')[0]} (PID ${collision.pid})` : 'Port already in use'}</span>
                <button
                    type="button"
                    onClick={() => window.confirm(`Stop PID ${collision?.pid} and take over :${p.conflictPort}?`) && resolveConflict()}
                    className="text-sm text-warn underline underline-offset-2 hover:no-underline"
                >
                    Free the port
                </button>
            </div>
        );
    }
    if (p.status === 'library') {
        return <div className="text-sm text-mute">{p.badge ?? 'Library'}</div>;
    }
    return (
        <div className="flex flex-col gap-1.5 items-start">
            <div className="flex items-center gap-2 text-sm text-mute"><Dot kind="off" /><span>Stopped</span></div>
            {p.startPort && (
                <button type="button" onClick={() => startProject(p.id)} className="text-sm underline underline-offset-2 hover:no-underline">
                    Start on <span className="font-mono text-xs">:{p.startPort}</span>
                </button>
            )}
        </div>
    );
}

function Git({ p }: { p: Project }) {
    const g = p.git;
    return (
        <div className="flex flex-col gap-0.5 text-sm">
            <span className="font-mono text-xs">{g.branch}</span>
            <span className="text-xs text-mute">
                {g.state === 'modified' ? `${g.modified} modified` : g.state === 'synced' ? 'Synced' : 'Clean'}
            </span>
        </div>
    );
}

function Milestone({ p }: { p: Project }) {
    const { done, total, label } = p.milestone;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return (
        <div className="flex flex-col gap-1 min-w-0" title={`${done} of ${total}`}>
            <div className="flex items-baseline justify-between gap-2 text-xs text-mute">
                <span className="truncate">{label}</span>
                <span className="font-mono">{done}/{total}</span>
            </div>
            <div className="h-0.5 bg-line"><div className="h-full bg-ink" style={{ width: `${pct}%` }} /></div>
        </div>
    );
}

function Launchers({ p }: { p: Project }) {
    const [ide, term] = p.quickActions;
    const second = () => (term.icon === 'external' && p.port ? window.open(`http://localhost:${p.port}`, '_blank') : api.openInTerminal(p.id));
    return (
        <div className="flex items-center gap-1 md:justify-end">
            <Btn variant="line" onClick={() => api.openInIde(p.id)} title={`Open with ${ide.label}`}><Code className="w-3.5 h-3.5" />{ide.label}</Btn>
            <Btn variant="line" onClick={second} title={term.label}><Terminal className="w-3.5 h-3.5" />{term.label}</Btn>
        </div>
    );
}

export function ProjectRow({ p, onOpen, dense = false }: { p: Project; onOpen: (id: string) => void; dense?: boolean }) {
    const grid = dense ? 'md:grid-cols-[minmax(0,1fr)_auto]' : 'md:grid-cols-[minmax(0,1fr)_170px_170px_236px]';
    const place = (col: number, row: number) => (dense ? `md:col-start-${col} md:row-start-${row}` : '');
    return (
        <div className={`grid gap-x-6 gap-y-3 py-4 border-b border-line md:items-start ${grid}`}>
            <div className={`min-w-0 ${place(1, 1)}`}>
                <button type="button" onClick={() => onOpen(p.id)} className="text-xl font-semibold condensed text-left hover:underline underline-offset-4 decoration-1 truncate max-w-full">
                    {p.name}
                </button>
                <div className="font-mono text-xs text-faint truncate">{p.path}</div>
                <div className="mt-1 text-xs text-mute">{p.stack.map((t) => t.label).join(', ')}</div>
            </div>
            <div className={`flex gap-2.5 min-w-0 ${dense ? 'flex-row items-end gap-6 md:col-start-1 md:row-start-2' : 'flex-col'}`}>
                <Git p={p} />
                <div className={dense ? 'flex-1 min-w-0 max-w-[240px]' : ''}><Milestone p={p} /></div>
            </div>
            <div className={`${place(2, 1)} ${dense ? 'md:justify-self-end md:min-w-[170px]' : ''}`}><State p={p} /></div>
            <div className={`${place(2, 2)} ${dense ? 'md:justify-self-end' : ''}`}><Launchers p={p} /></div>
        </div>
    );
}

export function ProjectTile({ p, onOpen }: { p: Project; onOpen: (id: string) => void }) {
    return (
        <div className="flex flex-col gap-4 p-4 border border-line rounded-lg bg-panel">
            <div className="min-w-0">
                <button type="button" onClick={() => onOpen(p.id)} className="text-xl font-semibold condensed text-left hover:underline underline-offset-4 decoration-1 truncate max-w-full">
                    {p.name}
                </button>
                <div className="font-mono text-xs text-faint truncate">{p.path}</div>
                <div className="mt-1 text-xs text-mute">{p.stack.map((t) => t.label).join(', ')}</div>
            </div>
            <State p={p} />
            <Git p={p} />
            <Milestone p={p} />
            <div className="mt-auto pt-1"><Launchers p={p} /></div>
        </div>
    );
}
