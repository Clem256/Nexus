import { useMemo, useRef, useState, type FormEvent } from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { useNexus } from '../store/store';
import { useSheet } from '../context/context';
import * as api from '../lib/api';
import { Btn, Empty, Select, Tabs, priorityLabel, priorityTone, useFlash } from '../components/ui/ui';
import type { Priority, Project, Task } from '../types/types';

type View = 'projects' | 'today' | 'file';
type Filter = 'ALL' | Priority;
const RANK: Record<Priority, number> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };
const PRIORITIES = [{ id: 'URGENT', label: 'Urgent' }, { id: 'HIGH', label: 'High' }, { id: 'NORMAL', label: 'Normal' }, { id: 'LOW', label: 'Low' }];

function parseQuickAdd(raw: string, projects: Project[]) {
    let title = raw;
    let projectId: string | undefined;
    let priority: Priority | undefined;
    let due: string | undefined;
    title = title.replace(/#([\w-]+)/g, (m, name: string) => {
        const p = projects.find((x) => x.id === name || x.name === name);
        if (p) { projectId = p.id; return ''; }
        return m;
    });
    title = title.replace(/!(urgent|high|normal|low)\b/gi, (_, p: string) => { priority = p.toUpperCase() as Priority; return ''; });
    title = title.replace(/@(today|tomorrow)\b/gi, (_, d: string) => { due = d[0].toUpperCase() + d.slice(1).toLowerCase(); return ''; });
    return { title: title.replace(/\s+/g, ' ').trim(), projectId, priority, due };
}

function TaskLine({ t }: { t: Task }) {
    const { toggleTask, deleteTask } = useNexus();
    return (
        <div className="group flex items-center gap-3 py-2.5 border-b border-line">
            <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} aria-label={`Mark “${t.title}” as ${t.done ? 'not done' : 'done'}`} className="w-3.5 h-3.5 accent-[rgb(var(--ink))] cursor-pointer" />
            <span className={`flex-1 min-w-0 text-base truncate ${t.done ? 'line-through text-faint' : ''}`}>
                {t.scope && <span className="font-mono text-xs text-mute mr-2 no-underline inline-block">{t.scope}</span>}
                {t.title}
                {t.tag && <span className="ml-2 font-mono text-xs text-faint">#{t.tag}</span>}
            </span>
            {t.done ? (
                <span className="text-xs text-faint">{t.doneAt}</span>
            ) : (
                <>
                    <span className={`text-sm w-14 ${priorityTone(t.priority)}`}>{priorityLabel(t.priority)}</span>
                    <span className={`text-xs w-20 text-right ${t.dueTone === 'error' ? 'text-warn' : 'text-mute'}`}>{t.due ?? ''}</span>
                </>
            )}
            <button type="button" onClick={() => deleteTask(t.id)} aria-label="Delete task" className="text-faint hover:text-stop opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
    );
}

export default function Tasks() {
    const { projects, tasks, addTask, reorderFocus, syncTodo, archiveCompleted } = useNexus();
    const sheet = useSheet();
    const inputRef = useRef<HTMLInputElement>(null);
    const [view, setView] = useState<View>('projects');
    const [filter, setFilter] = useState<Filter>('ALL');
    const [draft, setDraft] = useState('');
    const [selected, setSelected] = useState(projects[0]?.id ?? '');
    const [qPriority, setQPriority] = useState<Priority>('NORMAL');
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
    const [dragId, setDragId] = useState<string | null>(null);
    const [syncing, flashSync] = useFlash(900);
    const [previewId, setPreviewId] = useState('');

    const open = tasks.filter((t) => !t.done);
    const groups = useMemo(() => projects
        .map((p) => ({ project: p, tasks: tasks.filter((t) => t.projectId === p.id).sort((a, b) => Number(a.done) - Number(b.done) || RANK[a.priority] - RANK[b.priority]) }))
        .filter((g) => g.tasks.length > 0), [projects, tasks]);
    const today = tasks.filter((t) => t.focus).sort((a, b) => a.focus!.order - b.focus!.order);
    const doneToday = tasks.filter((t) => t.doneToday).length;
    const velocityTotal = doneToday + open.length;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const parsed = parseQuickAdd(draft, projects);
        if (!parsed.title) return;
        addTask({ projectId: parsed.projectId ?? selected, title: parsed.title, priority: parsed.priority ?? qPriority, due: parsed.due, focus: parsed.due === 'Today' });
        setDraft('');
        inputRef.current?.focus();
    };
    const sync = async () => { flashSync(); await syncTodo(); };

    const filePid = previewId || groups[0]?.project.id || '';
    const fileGroup = groups.find((g) => g.project.id === filePid);

    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-hero font-semibold condensed">Tasks</h1>
                    <p className="mt-2 text-base text-mute">{open.length} open in {groups.length} projects, {doneToday} done today.</p>
                </div>
                <Btn onClick={sync}>{syncing ? 'Syncing…' : 'Sync TODO.md files'}</Btn>
            </div>

            <form onSubmit={submit} className="mt-8 flex flex-wrap items-center gap-2 border-y border-ink py-3">
                <input
                    ref={inputRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder='Add a task, for example "Fix auth bug #auth-daemon !high @today"'
                    aria-label="New task"
                    className="flex-1 min-w-[240px] h-8 bg-transparent text-base outline-none"
                />
                <Select label="Project" value={selected} onChange={setSelected} options={projects.map((p) => ({ id: p.id, label: p.name }))} />
                <Select label="Priority" value={qPriority} onChange={(v) => setQPriority(v as Priority)} options={PRIORITIES} />
                <Btn variant="solid" type="submit">Add task</Btn>
            </form>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <Tabs value={view} onChange={setView} items={[{ id: 'projects', label: 'By project' }, { id: 'today', label: 'Today', count: today.length }, { id: 'file', label: 'TODO.md' }]} />
                {view === 'projects' && (
                    <label className="flex items-center gap-2 text-sm text-mute pb-1">
                        Priority
                        <Select label="Filter by priority" value={filter} onChange={(v) => setFilter(v as Filter)} options={[{ id: 'ALL', label: 'All' }, ...PRIORITIES]} />
                    </label>
                )}
            </div>

            {view === 'projects' && (
                <div className="pt-2">
                    {groups.length === 0 && <Empty>No task yet. Add one above.</Empty>}
                    {groups.map(({ project, tasks: ts }) => {
                        const visible = ts.filter((t) => t.done || filter === 'ALL' || t.priority === filter);
                        const openCount = ts.filter((t) => !t.done).length;
                        const doneCount = ts.length - openCount;
                        const isCollapsed = collapsed.has(project.id);
                        return (
                            <section key={project.id} className="mt-6">
                                <div className="flex items-baseline gap-3">
                                    <button
                                        type="button"
                                        aria-expanded={!isCollapsed}
                                        onClick={() => setCollapsed((s) => { const n = new Set(s); n.has(project.id) ? n.delete(project.id) : n.add(project.id); return n; })}
                                        className="text-xl font-semibold condensed hover:underline underline-offset-4 decoration-1"
                                    >
                                        {project.name}
                                    </button>
                                    <span className="text-sm text-mute">{openCount} open{doneCount > 0 && `, ${doneCount} done`}</span>
                                    {project.status === 'conflict' && <span className="text-sm text-warn">Conflict on :{project.conflictPort}</span>}
                                    <span className="ml-auto flex items-center gap-4 text-sm text-mute">
                                        {doneCount > 0 && <button type="button" onClick={() => archiveCompleted(project.id)} className="underline underline-offset-2 hover:text-ink">Archive done</button>}
                                        <button type="button" onClick={() => sheet.open(project.id)} className="underline underline-offset-2 hover:text-ink">Details</button>
                                    </span>
                                </div>
                                {!isCollapsed && <div className="mt-1 border-t border-line">{visible.length ? visible.map((t) => <TaskLine key={t.id} t={t} />) : <p className="py-3 text-sm text-mute">No task with this priority.</p>}</div>}
                            </section>
                        );
                    })}
                </div>
            )}

            {view === 'today' && (
                <div className="pt-4 max-w-[760px]">
                    <p className="text-sm text-mute pb-2">Drag a task to change the order. {doneToday} of {velocityTotal} done today.</p>
                    {today.length === 0 && <Empty>Nothing planned for today. Add a task with @today.</Empty>}
                    <ul className="border-t border-ink">
                        {today.map((t) => {
                            const p = projects.find((x) => x.id === t.projectId);
                            return (
                                <li
                                    key={t.id}
                                    draggable
                                    onDragStart={() => setDragId(t.id)}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={() => { if (dragId) reorderFocus(dragId, t.id); setDragId(null); }}
                                    className={`flex items-start gap-3 py-3 border-b border-line cursor-grab active:cursor-grabbing ${dragId === t.id ? 'opacity-40' : ''}`}
                                >
                                    <GripVertical className="w-3.5 h-3.5 mt-1 text-faint" aria-hidden />
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-base ${t.highlight ? 'font-medium' : ''}`}>{t.title}</p>
                                        <p className="mt-0.5 text-xs text-mute">
                                            {p?.name}
                                            <span className={`ml-3 ${priorityTone(t.priority)}`}>{priorityLabel(t.priority)}</span>
                                            {t.focus?.hint && <span className={`ml-3 ${t.focus.hint.tone === 'error' || t.focus.hint.tone === 'tertiary' ? 'text-warn' : ''}`}>{t.focus.hint.label}</span>}
                                            {t.focus?.note && <span className="ml-3">{t.focus.note}</span>}
                                            {t.port && <span className="ml-3 font-mono">{t.port}</span>}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {view === 'file' && (
                <div className="pt-4 max-w-[760px]">
                    <div className="flex items-center gap-3 pb-3">
                        <Select label="Project" value={filePid} onChange={setPreviewId} options={groups.map((g) => ({ id: g.project.id, label: g.project.name }))} />
                        <span className="font-mono text-xs text-mute">{fileGroup?.project.path}/TODO.md</span>
                        {fileGroup && <Btn variant="text" className="ml-auto" onClick={() => api.openInIde(fileGroup.project.id)}>Open in editor</Btn>}
                    </div>
                    {fileGroup && (
                        <pre className="font-mono text-xs leading-6 p-4 rounded border border-line bg-panel overflow-x-auto select-text whitespace-pre-wrap">
{`# ${fileGroup.project.name} Tasks

## In Progress
${fileGroup.tasks.filter((t) => !t.done).map((t) => `- [ ] ${t.scope ? `[${t.scope}] ` : ''}${t.title}${t.priority === 'HIGH' || t.priority === 'URGENT' ? ` !${t.priority.toLowerCase()}` : ''}${t.due === 'Today' || t.due === 'Tomorrow' ? ` @${t.due.toLowerCase()}` : ''}`).join('\n') || '(empty)'}

## Completed
${fileGroup.tasks.filter((t) => t.done).map((t) => `- [x] ${t.scope ? `[${t.scope}] ` : ''}${t.title}${t.doneAt ? ` (done ${t.doneAt})` : ''}`).join('\n') || '(empty)'}`}
                        </pre>
                    )}
                    {fileGroup && fileGroup.project.git.modified > 0 && <p className="pt-2 text-xs text-mute">{fileGroup.project.git.modified} uncommitted changes in this repository.</p>}
                </div>
            )}
        </div>
    );
}
