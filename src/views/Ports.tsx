import { Fragment, useMemo, useRef, useState } from 'react';
import { useNexus } from '../store/store';
import * as api from '../lib/api';
import { Btn, Dot, useFlash } from '../components/ui/ui';

const TH = 'py-2 pr-4 text-left text-sm font-medium text-mute';

export default function Ports() {
    const { workspace, projects, processes, staticPorts, killProcess, killIdle, resolveConflict, launchStaticPort, reassignStaticPort, settings } = useNexus();
    const [query, setQuery] = useState('');
    const [inspecting, setInspecting] = useState<number | null>(null);
    const [rescanning, flashRescan] = useFlash(900);
    const declaredRef = useRef<HTMLElement>(null);

    const name = (id: string) => projects.find((p) => p.id === id)?.name ?? id;
    const collision = processes.find((p) => p.status === 'collision');
    const manifests = new Set(staticPorts.map((s) => s.file)).size;
    const q = query.trim().toLowerCase();
    const filtered = useMemo(
        () => processes.filter((p) => !q || `:${p.port} ${p.pid} ${p.command} ${name(p.projectId)}`.toLowerCase().includes(q)),
        [processes, projects, q],
    );

    return (
        <div>
            <h1 className="text-hero font-semibold condensed">Ports</h1>
            <p className="mt-2 text-base text-mute">
                {processes.length} listening on this machine, {staticPorts.length} declared in {manifests} config files.{' '}
                {settings.pollInterval === 'manual' ? 'Refresh is manual.' : `Checked every ${settings.pollInterval.replace('s', ' s')}.`}
            </p>

            {collision && (
                <div className="mt-8 p-4 rounded border border-warn/60 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-lg font-semibold">Port :{collision.port} is already in use</p>
                        <p className="mt-0.5 text-sm text-mute">
                            <span className="font-mono text-xs text-ink">{collision.command.split(' / ')[0]}</span> (PID {collision.pid}) holds the port, but <span className="text-ink">{name(collision.projectId)}</span> is configured to use it.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Btn onClick={() => declaredRef.current?.scrollIntoView({ behavior: 'smooth' })}>View config</Btn>
                        <Btn variant="warn" onClick={() => window.confirm(`Stop PID ${collision.pid} on :${collision.port}?`) && resolveConflict()}>Stop PID {collision.pid}</Btn>
                    </div>
                </div>
            )}

            <section className="mt-10">
                <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-ink">
                    <h2 className="text-lg font-semibold tracking-tight mr-auto">Listening</h2>
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by port, PID or name" aria-label="Filter processes" className="h-8 w-60 px-3 rounded border border-line bg-panel text-sm focus:border-ink" />
                    <Btn variant="danger" onClick={() => window.confirm('Stop all idle listening processes?') && killIdle()}>Stop idle</Btn>
                </div>
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-line">
                            <th className={TH}>Port</th><th className={TH}>Project</th><th className={TH}>Command</th><th className={`${TH} text-right`}>Memory</th><th className={`${TH} text-right`}>CPU</th><th className={TH}>Status</th><th />
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 && <tr><td colSpan={7} className="py-6 text-sm text-mute">{q ? `Nothing matches “${query}”.` : 'Nothing is listening right now.'}</td></tr>}
                        {filtered.map((p) => {
                            const bad = p.status === 'collision';
                            return (
                                <Fragment key={p.pid}>
                                    <tr className="border-b border-line align-top">
                                        <td className={`py-3 pr-4 font-mono text-base ${bad ? 'text-warn font-medium' : ''}`}>:{p.port}<span className="ml-2 text-xs text-faint">{p.protocol}</span></td>
                                        <td className="py-3 pr-4 text-base">{name(p.projectId)}</td>
                                        <td className="py-3 pr-4"><span className="font-mono text-xs">{p.command.split(' / ')[0]}</span><span className="block font-mono text-xs text-faint">PID {p.pid}</span></td>
                                        <td className="py-3 pr-4 font-mono text-xs text-right">{p.memoryMb} MB</td>
                                        <td className="py-3 pr-4 font-mono text-xs text-right">{p.cpuPct}%</td>
                                        <td className="py-3 pr-4"><span className={`flex items-center gap-1.5 text-sm ${bad ? 'text-warn font-medium' : 'text-mute'}`}><Dot kind={bad ? 'warn' : 'run'} />{bad ? 'Conflict' : 'Listening'}</span></td>
                                        <td className="py-3 text-right whitespace-nowrap">
                                            <button type="button" onClick={() => setInspecting(inspecting === p.pid ? null : p.pid)} className="text-sm text-mute underline underline-offset-2 hover:text-ink mr-4">{inspecting === p.pid ? 'Hide' : 'Inspect'}</button>
                                            {!bad && <button type="button" onClick={() => window.open(`http://localhost:${p.port}`, '_blank')} className="text-sm text-mute underline underline-offset-2 hover:text-ink mr-4">Open</button>}
                                            <button type="button" onClick={() => window.confirm(`Stop PID ${p.pid} (:${p.port})?`) && killProcess(p.pid)} className="text-sm text-stop underline underline-offset-2 hover:no-underline">Stop</button>
                                        </td>
                                    </tr>
                                    {inspecting === p.pid && (
                                        <tr className="border-b border-line"><td colSpan={7} className="py-3">
                                            <pre className="font-mono text-xs text-mute select-text">{`$ lsof -i :${p.port}\n${p.command.split(' ')[0]}  PID ${p.pid}  ${p.protocol} *:${p.port} (LISTEN)`}</pre>
                                        </td></tr>
                                    )}
                                </Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </section>

            <section ref={declaredRef} className="mt-14 scroll-mt-20">
                <div className="flex flex-wrap items-baseline gap-3 pb-2 border-b border-ink">
                    <h2 className="text-lg font-semibold tracking-tight mr-auto">Declared in config</h2>
                    <span className="text-sm text-mute">Read from {manifests} files in <span className="font-mono text-xs">{workspace.root}</span></span>
                    <Btn onClick={() => { flashRescan(); api.scanWorkspace(); }}>{rescanning ? 'Scanning…' : 'Rescan'}</Btn>
                </div>
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-line"><th className={TH}>Port</th><th className={TH}>Project</th><th className={TH}>Declared in</th><th className={TH}>Status</th><th /></tr>
                    </thead>
                    <tbody>
                        {staticPorts.map((s) => (
                            <tr key={s.id} className="border-b border-line align-top">
                                <td className={`py-3 pr-4 font-mono text-base ${s.status === 'conflict' ? 'text-warn font-medium' : ''}`}>:{s.port}</td>
                                <td className="py-3 pr-4 text-base">{name(s.projectId)}</td>
                                <td className="py-3 pr-4"><span className="font-mono text-xs">{s.file}{s.fileAnchor}</span><span className="block font-mono text-xs text-faint">{s.key}{s.note && `, ${s.note}`}</span></td>
                                <td className="py-3 pr-4">
                                    {s.status === 'conflict' && <span className="flex items-center gap-1.5 text-sm text-warn font-medium"><Dot kind="warn" />Conflict with PID {s.conflictPid}</span>}
                                    {s.status === 'active' && <span className="flex items-center gap-1.5 text-sm text-mute"><Dot kind="run" />Running</span>}
                                    {s.status === 'offline' && <span className="flex items-center gap-1.5 text-sm text-mute"><Dot kind="off" />Free</span>}
                                </td>
                                <td className="py-3 text-right whitespace-nowrap">
                                    {s.status === 'conflict' && (
                                        <button type="button" onClick={() => { const v = window.prompt(`New port for ${name(s.projectId)} (${s.key})`, String(s.port + 1)); const n = Number(v); if (v && Number.isInteger(n) && n > 0 && n < 65536) reassignStaticPort(s.id, n); }} className="text-sm text-warn underline underline-offset-2 hover:no-underline mr-4">Change port</button>
                                    )}
                                    {s.status === 'offline' && <button type="button" onClick={() => launchStaticPort(s.id)} className="text-sm underline underline-offset-2 hover:no-underline mr-4">Start</button>}
                                    <button type="button" onClick={() => api.openInIde(s.projectId)} className="text-sm text-mute underline underline-offset-2 hover:text-ink">{s.status === 'conflict' && s.line ? `Open at line ${s.line}` : 'Open file'}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}
