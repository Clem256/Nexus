import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNexus } from '../store/store';
import { useSheet } from '../context/context';
import { ProjectRow } from '../lib/projects';
import { Btn, Empty, Heading, priorityLabel, priorityTone } from '../components/ui/ui';

export default function Overview() {
    const { projects, tasks, processes, workspace, resolveConflict, toggleTask, addTask } = useNexus();
    const sheet = useSheet();
    const [draft, setDraft] = useState('');

    const running = projects.filter((p) => p.status === 'online').length;
    const conflicts = processes.filter((p) => p.status === 'collision');
    const conflict = conflicts[0];
    const conflictProject = conflict && projects.find((p) => p.id === conflict.projectId);
    const open = tasks.filter((t) => !t.done);
    const high = open.filter((t) => t.priority === 'HIGH' || t.priority === 'URGENT').length;
    const modified = projects.reduce((n, p) => n + p.git.modified, 0);

    const active = projects.filter((p) => p.status === 'online' || p.status === 'conflict').sort((a, b) => Number(b.status === 'conflict') - Number(a.status === 'conflict'));
    const today = tasks.filter((t) => t.focus).sort((a, b) => a.focus!.order - b.focus!.order);
    const doneToday = today.filter((t) => t.done).length;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const title = draft.trim();
        if (!title) return;
        addTask({ projectId: projects[0].id, title, priority: 'NORMAL', due: 'Today', focus: true });
        setDraft('');
    };

    return (
        <div>
            <section className="pb-10">
                <h1 className="text-hero font-semibold condensed">
                    {running} {running === 1 ? 'server' : 'servers'} running.
                </h1>
                <p className={`text-hero font-semibold condensed ${conflicts.length ? 'text-warn' : 'text-faint'}`}>
                    {conflicts.length ? `${conflicts.length} port ${conflicts.length === 1 ? 'conflict' : 'conflicts'} to resolve.` : 'No port conflicts.'}
                </p>
                <p className="mt-4 text-base text-mute max-w-[60ch]">
                    {open.length} tasks open, {high} of them high priority. {modified} modified files across {projects.length} repositories in <span className="font-mono text-sm">{workspace.root}</span>.
                </p>
                {conflict && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <Btn variant="warn" onClick={() => window.confirm(`Stop PID ${conflict.pid} on :${conflict.port}?`) && resolveConflict()}>
                            Stop PID {conflict.pid} and free :{conflict.port}
                        </Btn>
                        <span className="text-sm text-mute">
                            <span className="font-mono text-xs text-ink">{conflict.command.split(' / ')[0]}</span> holds the port that {conflictProject?.name ?? 'a project'} needs.{' '}
                            <Link to="/ports" className="underline underline-offset-2 hover:no-underline text-ink">See ports</Link>
                        </span>
                    </div>
                )}
            </section>

            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
                <section>
                    <Heading aside={<Link to="/projects" className="underline underline-offset-2 hover:text-ink">All {projects.length} projects</Link>}>Active projects</Heading>
                    {active.length === 0 ? <Empty>Nothing is running. Start a project from the list.</Empty> : active.map((p) => <ProjectRow key={p.id} p={p} onOpen={sheet.open} dense />)}
                </section>

                <aside>
                    <Heading aside={`${doneToday} of ${today.length} done`}>Today</Heading>
                    <form onSubmit={submit} className="py-3 border-b border-line">
                        <input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="Add a task for today"
                            aria-label="Add a task for today"
                            className="w-full h-8 bg-transparent text-base outline-none"
                        />
                    </form>
                    {today.length === 0 && <Empty>No task planned for today.</Empty>}
                    <ul>
                        {today.map((t) => {
                            const p = projects.find((x) => x.id === t.projectId);
                            return (
                                <li key={t.id} className="flex items-start gap-3 py-3 border-b border-line">
                                    <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} aria-label={`Mark “${t.title}” as done`} className="mt-1 w-3.5 h-3.5 accent-[rgb(var(--ink))] cursor-pointer" />
                                    <div className="min-w-0">
                                        <p className={`text-base ${t.done ? 'line-through text-faint' : ''}`}>{t.title}</p>
                                        <p className="mt-0.5 text-xs text-mute">
                                            {p?.name}
                                            {!t.done && <span className={`ml-3 ${priorityTone(t.priority)}`}>{priorityLabel(t.priority)}</span>}
                                            {t.focus?.hint && !t.done && <span className="ml-3">{t.focus.hint.label}</span>}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                    <p className="pt-3 text-sm"><Link to="/tasks" className="text-mute underline underline-offset-2 hover:text-ink">All tasks</Link></p>
                </aside>
            </div>
        </div>
    );
}
