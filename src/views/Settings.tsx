import { useState, type ReactNode } from 'react';
import { Lock, Trash2 } from 'lucide-react';
import { useNexus } from '../store/store';
import { Btn, Select, Toggle } from '../components/ui/ui';
import type { Settings as S } from '../types/types';

function Row({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
    return (
        <div className="grid gap-x-10 gap-y-2 py-5 border-b border-line md:grid-cols-[260px_minmax(0,1fr)]">
            <div>
                <p className="text-base font-medium">{title}</p>
                {desc && <p className="mt-0.5 text-sm text-mute">{desc}</p>}
            </div>
            <div className="min-w-0">{children}</div>
        </div>
    );
}

const Input = (p: React.InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`h-8 w-full px-3 rounded border border-line bg-panel text-sm font-mono focus:border-ink ${p.className ?? ''}`} />;

export default function Settings() {
    const { settings: saved, saveSettings, resetSettings, workspace } = useNexus();
    const [s, setS] = useState<S>(saved);
    const [saving, setSaving] = useState(false);
    const [justSaved, setJustSaved] = useState(false);
    const dirty = JSON.stringify(s) !== JSON.stringify(saved);
    const set = <K extends keyof S>(k: K, v: S[K]) => { setS((x) => ({ ...x, [k]: v })); setJustSaved(false); };

    const save = async () => {
        setSaving(true);
        await saveSettings(s);
        setSaving(false);
        setJustSaved(true);
    };
    const addFolder = () => {
        const path = window.prompt('Folder to monitor', '~/')?.trim();
        if (path) set('folders', [...s.folders, { path, primary: false, repoCount: 0 }]);
    };

    return (
        <div className="max-w-[860px]">
            <h1 className="text-hero font-semibold condensed">Settings</h1>
            <p className="mt-2 mb-8 text-base text-mute">Nexus {workspace.appVersion}, database at <span className="font-mono text-sm">{workspace.dbPath}</span></p>

            <h2 className="text-lg font-semibold tracking-tight pb-2 border-b border-ink">Workspace</h2>
            <Row title="Monitored folders" desc="Nexus looks for Git repositories in these folders.">
                <ul>
                    {s.folders.map((f) => (
                        <li key={f.path} className="flex items-center gap-3 py-2 border-b border-line first:pt-0">
                            <span className="font-mono text-sm">{f.path}</span>
                            <span className="text-sm text-mute">{f.primary ? 'Primary' : 'Secondary'}</span>
                            <span className="ml-auto text-sm text-mute">{f.repoCount} repositories</span>
                            {f.primary ? <Lock className="w-3.5 h-3.5 text-faint" aria-label="The primary folder cannot be removed" /> : (
                                <button type="button" aria-label={`Remove ${f.path}`} onClick={() => set('folders', s.folders.filter((x) => x.path !== f.path))} className="text-faint hover:text-stop"><Trash2 className="w-3.5 h-3.5" /></button>
                            )}
                        </li>
                    ))}
                </ul>
                <button type="button" onClick={addFolder} className="mt-3 text-sm underline underline-offset-2 hover:no-underline">Add a folder</button>
            </Row>
            <Row title="Scan on startup" desc="Look for new repositories every time Nexus starts.">
                <Toggle checked={s.autoScan} onChange={(v) => set('autoScan', v)} label="Scan on startup" />
            </Row>
            <Row title="Ignored folders" desc="Comma-separated names skipped while scanning.">
                <Input value={s.ignored} onChange={(e) => set('ignored', e.target.value)} aria-label="Ignored folders" />
            </Row>

            <h2 className="mt-12 text-lg font-semibold tracking-tight pb-2 border-b border-ink">Editor and terminal</h2>
            <Row title="Editor" desc="What “Open in editor” launches.">
                <div className="flex flex-col gap-2 max-w-[360px]">
                    <Select label="Editor" className="w-full" value={s.ide} onChange={(v) => set('ide', v)} options={[{ id: 'vscode', label: 'VS Code' }, { id: 'idea', label: 'IntelliJ IDEA' }, { id: 'zed', label: 'Zed' }, { id: 'cursor', label: 'Cursor' }, { id: 'custom', label: 'Custom' }]} />
                    <Input value={s.ideCommand} onChange={(e) => set('ideCommand', e.target.value)} aria-label="Editor command" />
                </div>
            </Row>
            <Row title="Terminal" desc="What “Terminal” launches. {path} is replaced by the project folder.">
                <div className="flex flex-col gap-2 max-w-[360px]">
                    <Select label="Terminal" className="w-full" value={s.terminal} onChange={(v) => set('terminal', v)} options={[{ id: 'warp', label: 'Warp' }, { id: 'iterm', label: 'iTerm2' }, { id: 'terminal', label: 'Terminal' }, { id: 'wezterm', label: 'WezTerm' }, { id: 'custom', label: 'Custom' }]} />
                    <Input value={s.terminalArgs} onChange={(e) => set('terminalArgs', e.target.value)} aria-label="Terminal arguments" />
                </div>
            </Row>

            <h2 className="mt-12 text-lg font-semibold tracking-tight pb-2 border-b border-ink">Tasks</h2>
            <Row title="Two-way sync" desc="Changes made in Nexus are written to the file, and edits to the file show up in Nexus.">
                <Toggle checked={s.twoWaySync} onChange={(v) => set('twoWaySync', v)} label="Two-way sync" />
            </Row>
            <Row title="Task file name" desc="The file read at the root of each repository.">
                <fieldset className="flex flex-col gap-2">
                    {([['TODO.md', 'TODO.md', 'Default'], ['TASKS.md', 'TASKS.md', 'Same format, different name'], ['custom', 'Custom', 'Your own file name or glob']] as const).map(([id, label, hint]) => (
                        <label key={id} className="flex items-center gap-3 cursor-pointer">
                            <input type="radio" name="manifest" checked={s.manifestName === id} onChange={() => set('manifestName', id)} className="accent-[rgb(var(--ink))]" />
                            <span className="font-mono text-sm">{label}</span>
                            <span className="text-sm text-mute">{hint}</span>
                        </label>
                    ))}
                    {s.manifestName === 'custom' && <Input value={s.customManifest} onChange={(e) => set('customManifest', e.target.value)} aria-label="Custom file name" className="max-w-[360px]" />}
                </fieldset>
            </Row>

            <h2 className="mt-12 text-lg font-semibold tracking-tight pb-2 border-b border-ink">Ports</h2>
            <Row title="Check interval" desc="How often Nexus looks at the ports in use.">
                <Select label="Check interval" value={s.pollInterval} onChange={(v) => set('pollInterval', v as S['pollInterval'])} options={[{ id: '1s', label: 'Every second (uses more CPU)' }, { id: '2s', label: 'Every 2 seconds (default)' }, { id: '5s', label: 'Every 5 seconds' }, { id: 'manual', label: 'Only when I refresh' }]} />
            </Row>
            <Row title="Notify on conflict" desc="Show a system notification when two projects want the same port.">
                <Toggle checked={s.notifyCollision} onChange={(v) => set('notifyCollision', v)} label="Notify on conflict" />
            </Row>

            <div className="sticky bottom-0 -mx-2 px-2 py-4 mt-6 bg-paper/95 backdrop-blur border-t border-line flex items-center gap-3">
                <span className="text-sm text-mute mr-auto">{justSaved ? 'Saved.' : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}</span>
                <Btn onClick={() => { setS(resetSettings()); setJustSaved(false); }}>Reset to defaults</Btn>
                <Btn variant="solid" onClick={save} disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</Btn>
            </div>
        </div>
    );
}
