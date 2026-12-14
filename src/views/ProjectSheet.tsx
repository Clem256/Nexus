/** Détail d'un projet, dans un panneau latéral : tâches, processus, ports, commits, liens. */
import { useEffect, useState, type FormEvent } from 'react';
import { Code, Copy, ExternalLink, Terminal, Trash2 } from 'lucide-react';
import { useNexus } from '../store/store';
import * as api from '../lib/api';
import { Btn, Dot, Select, Sheet, priorityLabel, priorityTone, useFlash } from '../components/ui/ui';
import type { EnvLink, Priority, ProjectProcess } from '../types/types';

const RANK: Record<Priority, number> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };

function Block({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="mt-9">
            <div className="flex items-baseline justify-between pb-2 border-b border-ink">
                <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                {aside && <div className="text-sm text-mute">{aside}</div>}
            </div>
            {children}
        </section>
    );
}

export default function ProjectSheet({ id, onClose }: { id: string; onClose: () => void }) {
    const { projects, tasks, projectDetails, processes, toggleTask, addTask, deleteTask, archiveCompleted, resolveConflict } = useNexus();
    const project = projects.find((p) => p.id === id);
    const detail = projectDetails[id];

    const [procs, setProcs] = useState<ProjectProcess[]>(detail?.processes ?? []);
    useEffect(() => setProcs(detail?.processes ?? []), [detail]);
    const [extraLinks, setExtraLinks] = useState<EnvLink[]>([]);
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<Priority>('NORMAL');
    const [highOnly, setHighOnly] = useState(false);
    const [copied, flashCopied] = useFlash(1000);

    if (!project) {
        return (
            <Sheet title="Project" onClose={onClose}>
                <p className="p-8 text-base text-mute">This project is no longer in the workspace.</p>
            </Sheet>
        );
    }

    const mine = tasks.filter((t) => t.projectId === project.id);
    const open = mine.filter((t) => !t.done).sort((a, b) => RANK[a.priority] - RANK[b.priority]);
    const done = mine.filter((t) => t.done);
    const shown = highOnly ? open.filter((t) => t.priority === 'HIGH' || t.priority === 'URGENT') : open;
    const pct = mine.length ? Math.round((done.length / mine.length) * 100) : 0;
    const collision = processes.find((p) => p.status === 'collision' && p.port === project.conflictPort);
    const links = [...(detail?.envLinks ?? []), ...extraLinks];
    const totalMem = procs.reduce((n, p) => n + p.memoryMb, 0);
    const todoPath = detail?.todoPath ?? `${project.path}/TODO.md`;

    const onAdd = (e: FormEvent) => {
        e.preventDefault();
        const t = title.trim();
        if (!t) return;
        addTask({ projectId: project.id, title: t, priority });
        setTitle('');
    };
    const addLink = () => {
        const href = window.prompt('Link URL')?.trim();
        if (href) setExtraLinks((l) => [...l, { id: `x${Date.now()}`, kind: 'github', label: href.replace(/^https?:\/\//, ''), href }]);
    };
    const copy = async () => {
        try { await navigator.clipboard.writeText(project.path); } catch { /* presse-papiers indisponible */ }
        flashCopied();
    };

    return (
        <Sheet title={project.name} onClose={onClose}>
            <div className="px-8 pt-8 pb-12">
                <h2 className="text-hero font-semibold condensed pr-10 truncate">{project.name}</h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    {project.status === 'online' && <span className="flex items-center gap-2"><Dot kind="run" />Running on <span className="font-mono text-xs">:{project.port}</span></span>}
                    {project.status === 'conflict' && <span className="flex items-center gap-2 text-warn font-medium"><Dot kind="warn" />Conflict on <span className="font-mono text-xs">:{project.conflictPort}</span></span>}
                    {(project.status === 'inactive' || project.status === 'library') && <span className="flex items-center gap-2 text-mute"><Dot kind="off" />{project.badge ?? 'Stopped'}</span>}
                    {project.version && <span className="font-mono text-xs text-mute">{project.version}</span>}
                    <span className="text-mute">{project.stack.map((t) => t.label).join(', ')}</span>
                </div>
                <button type="button" onClick={copy} title="Copy path" className="mt-2 flex items-center gap-1.5 font-mono text-xs text-mute hover:text-ink">
                    {project.path}<Copy className="w-3 h-3" />{copied && <span className="text-run font-sans">Copied</span>}
                </button>
                <p className="mt-3 text-sm text-mute">
                    <span className="font-mono text-xs text-ink">{project.git.branch}</span>, {detail?.uncommitted ?? project.git.modified} uncommitted
                    {detail && <>. Last commit <span className="font-mono text-xs">{detail.lastCommit.sha}</span> {detail.lastCommit.message}, {detail.lastCommit.when}.</>}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                    <Btn variant="solid" onClick={() => api.openInIde(project.id)}><Code className="w-3.5 h-3.5" />Open in editor</Btn>
                    <Btn onClick={() => api.openInTerminal(project.id)}><Terminal className="w-3.5 h-3.5" />Terminal</Btn>
                    {detail?.repoUrl && <Btn variant="text" onClick={() => window.open(detail.repoUrl, '_blank')}><ExternalLink className="w-3.5 h-3.5" />Repository</Btn>}
                </div>

                {collision && (
                    <div className="mt-6 flex items-center justify-between gap-4 p-3 rounded border border-warn/50">
                        <p className="text-sm">Port <span className="font-mono text-xs">:{project.conflictPort}</span> is used by <span className="font-mono text-xs">{collision.command.split(' / ')[0]}</span> (PID {collision.pid}).</p>
                        <Btn variant="warn" onClick={() => window.confirm(`Stop PID ${collision.pid}?`) && resolveConflict()}>Free the port</Btn>
                    </div>
                )}

                <Block
                    title="Tasks"
                    aside={
                        <button type="button" onClick={() => setHighOnly((v) => !v)} aria-pressed={highOnly} className={`underline underline-offset-2 hover:no-underline ${highOnly ? 'text-ink' : ''}`}>
                            {highOnly ? 'Show all' : 'High priority only'}
                        </button>
                    }
                >
                    <form onSubmit={onAdd} className="flex items-center gap-2 py-3 border-b border-line">
                        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Add a task to ${todoPath}`} aria-label="New task" className="flex-1 min-w-0 h-8 bg-transparent text-base outline-none" />
                        <Select label="Priority" value={priority} onChange={(v) => setPriority(v as Priority)} options={[{ id: 'URGENT', label: 'Urgent' }, { id: 'HIGH', label: 'High' }, { id: 'NORMAL', label: 'Normal' }, { id: 'LOW', label: 'Low' }]} />
                        <Btn variant="solid" type="submit">Add</Btn>
                    </form>
                    {shown.length === 0 && <p className="py-4 text-sm text-mute">Nothing open.</p>}
                    {shown.map((t) => (
                        <div key={t.id} className="group flex items-center gap-3 py-2.5 border-b border-line">
                            <input type="checkbox" checked={false} onChange={() => toggleTask(t.id)} aria-label={`Mark “${t.title}” as done`} className="w-3.5 h-3.5 accent-[rgb(var(--ink))] cursor-pointer" />
                            <span className="flex-1 min-w-0 text-base truncate">{t.scope && <span className="font-mono text-xs text-mute mr-2">{t.scope}</span>}{t.title}</span>
                            <span className={`text-sm ${priorityTone(t.priority)}`}>{priorityLabel(t.priority)}</span>
                            {t.due && <span className="text-xs text-mute w-16 text-right">{t.due}</span>}
                            <button type="button" onClick={() => deleteTask(t.id)} aria-label="Delete task" className="text-faint hover:text-stop opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                    ))}
                    {done.length > 0 && (
                        <>
                            <div className="flex items-baseline justify-between pt-5 pb-1 text-sm text-mute">
                                <span>Done ({done.length})</span>
                                <button type="button" onClick={() => archiveCompleted(project.id)} className="underline underline-offset-2 hover:text-ink">Archive</button>
                            </div>
                            {done.map((t) => (
                                <div key={t.id} className="group flex items-center gap-3 py-2 border-b border-line text-faint">
                                    <input type="checkbox" checked onChange={() => toggleTask(t.id)} aria-label={`Mark “${t.title}” as not done`} className="w-3.5 h-3.5 accent-[rgb(var(--ink))] cursor-pointer" />
                                    <span className="flex-1 min-w-0 truncate line-through text-base">{t.title}</span>
                                    <span className="text-xs">{t.doneAt}</span>
                                    <button type="button" onClick={() => deleteTask(t.id)} aria-label="Delete task" className="hover:text-stop opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                            ))}
                        </>
                    )}
                    <div className="pt-4">
                        <div className="flex justify-between text-xs text-mute mb-1.5"><span>{done.length} of {mine.length} done</span><span className="font-mono">{pct}%</span></div>
                        <div className="h-0.5 bg-line"><div className="h-full bg-ink" style={{ width: `${pct}%` }} /></div>
                    </div>
                </Block>

                <Block
                    title="Running processes"
                    aside={procs.length > 0 && <button type="button" onClick={() => window.confirm('Stop all processes of this project?') && Promise.all(procs.map((p) => api.killProcess(p.pid))).then(() => setProcs([]))} className="underline underline-offset-2 hover:text-ink">Stop all</button>}
                >
                    {procs.length === 0 && <p className="py-4 text-sm text-mute">Nothing is running for this project.</p>}
                    {procs.map((p) => (
                        <div key={p.pid} className="flex items-center gap-3 py-3 border-b border-line">
                            <Dot kind="run" />
                            <span className="font-mono text-sm">:{p.port}</span>
                            <span className="flex-1 min-w-0 truncate text-base">{p.label}</span>
                            <span className="font-mono text-xs text-mute">PID {p.pid}</span>
                            <span className="font-mono text-xs text-mute w-16 text-right">{p.memoryMb} MB</span>
                            {p.openUrl && <a href={p.openUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.openUrl}`} className="text-mute hover:text-ink"><ExternalLink className="w-3.5 h-3.5" /></a>}
                            <button type="button" onClick={async () => { await api.killProcess(p.pid); setProcs((x) => x.filter((y) => y.pid !== p.pid)); }} className="text-sm text-stop underline underline-offset-2 hover:no-underline">Stop</button>
                        </div>
                    ))}
                    {procs.length > 0 && <p className="pt-3 text-xs text-mute">Memory {totalMem.toFixed(1)} MB, up for {detail?.uptime ?? 'n/a'}.</p>}
                </Block>

                <Block title="Ports in config" aside="Read from the repository files">
                    {(detail?.configuredPorts ?? []).length === 0 && <p className="py-4 text-sm text-mute">No port found in this repository.</p>}
                    {(detail?.configuredPorts ?? []).map((c) => (
                        <div key={`${c.port}-${c.source}`} className="flex items-center gap-3 py-3 border-b border-line">
                            <span className="font-mono text-sm w-12">:{c.port}</span>
                            <span className="flex-1 min-w-0 truncate"><span className="font-mono text-xs">{c.source}</span> <span className="font-mono text-xs text-mute">{c.key}</span></span>
                            {c.status === 'conflict' ? (
                                <>
                                    <span className="flex items-center gap-1.5 text-sm text-warn font-medium"><Dot kind="warn" />Conflict</span>
                                    {collision && <button type="button" onClick={() => window.confirm(`Stop PID ${collision.pid}?`) && resolveConflict()} className="text-sm text-warn underline underline-offset-2 hover:no-underline">Resolve</button>}
                                </>
                            ) : (
                                <span className="flex items-center gap-1.5 text-sm text-mute"><Dot kind={c.status === 'active' ? 'run' : 'off'} />{c.status === 'active' ? 'Running' : 'Free'}</span>
                            )}
                        </div>
                    ))}
                </Block>

                <Block title="Recent commits" aside={detail ? `${detail.aheadBy} ahead of origin` : undefined}>
                    {(detail?.commits ?? []).length === 0 && <p className="py-4 text-sm text-mute">No git history yet.</p>}
                    {(detail?.commits ?? []).map((c) => (
                        <div key={c.sha} className="py-3 border-b border-line">
                            <div className="flex items-baseline gap-3">
                                <span className="flex-1 min-w-0 text-base truncate">{c.message}</span>
                                <span className="font-mono text-xs text-mute">{c.sha}</span>
                                <span className="text-xs text-mute w-14 text-right">{c.when}</span>
                            </div>
                            <p className="font-mono text-xs text-faint truncate">{c.path}</p>
                        </div>
                    ))}
                </Block>

                <Block title="Links">
                    {links.map((l) => (
                        <a key={l.id} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="flex items-center justify-between gap-3 py-3 border-b border-line hover:bg-ink/[0.03]">
                            <span className="font-mono text-sm truncate">{l.label}</span>
                            {l.badge ? <span className={`text-xs ${l.badge.tone === 'primary' ? 'text-run' : 'text-mute'} ${l.badge.mono ? 'font-mono' : ''}`}>{l.badge.label}</span> : <ExternalLink className="w-3.5 h-3.5 text-faint" />}
                        </a>
                    ))}
                    <button type="button" onClick={addLink} className="mt-3 text-sm text-mute underline underline-offset-2 hover:text-ink">Add a link</button>
                </Block>
            </div>
        </Sheet>
    );
}
