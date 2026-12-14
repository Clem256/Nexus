import { useMemo, useState } from 'react';
import { useNexus } from '../store/store';
import { useSheet } from '../context/context';
import { ProjectRow, ProjectTile } from '../lib/projects';
import { Empty, Select, Tabs, Toggle } from '../components/ui/ui';
import type { Category } from '../types/types';

type Cat = 'all' | Category;
type Sort = 'recent' | 'name' | 'status' | 'tasks';
const STATUS_RANK = { conflict: 0, online: 1, inactive: 2, library: 3 } as const;
const CATS: { id: Cat; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'rust', label: 'Rust' },
    { id: 'web', label: 'Web' },
    { id: 'backend', label: 'Backend' },
    { id: 'containerized', label: 'Containers' },
];

export default function Projects() {
    const { projects, tasks } = useNexus();
    const sheet = useSheet();
    const [cat, setCat] = useState<Cat>('all');
    const [running, setRunning] = useState(false);
    const [sort, setSort] = useState<Sort>('recent');
    const [tiles, setTiles] = useState(false);

    const pending = useMemo(() => {
        const m = new Map<string, number>();
        tasks.filter((t) => !t.done).forEach((t) => m.set(t.projectId, (m.get(t.projectId) ?? 0) + 1));
        return m;
    }, [tasks]);

    const list = useMemo(() => {
        const l = projects.filter(
            (p) =>
                (cat === 'all' || (p.categories ?? []).includes(cat)) &&
                (!running || p.status === 'online' || p.status === 'conflict')
        );
        if (sort === 'recent') l.sort((a, b) => (b.modifiedAt ?? '').localeCompare(a.modifiedAt ?? ''));
        if (sort === 'name') l.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
        if (sort === 'status') l.sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
        if (sort === 'tasks') l.sort((a, b) => (pending.get(b.id) ?? 0) - (pending.get(a.id) ?? 0));
        return l;
    }, [projects, cat, running, sort, pending]);

    const count = (c: Cat) =>
        c === 'all' ? projects.length : projects.filter((p) => (p.categories ?? []).includes(c)).length;
    return (
        <div>
            <h1 className="text-hero font-semibold condensed">Projects</h1>
            <p className="mt-2 mb-8 text-base text-mute">{projects.length} repositories found in your monitored folders.</p>

            <Tabs value={cat} onChange={setCat} items={CATS.map((c) => ({ ...c, count: count(c.id) }))} />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <Toggle checked={running} onChange={setRunning} label="Running only" />
                    Running only
                </label>
                <label className="flex items-center gap-2 text-sm text-mute">
                    Sort by
                    <Select
                        label="Sort by"
                        value={sort}
                        onChange={(v) => setSort(v as Sort)}
                        options={[
                            { id: 'recent', label: 'Recently modified' },
                            { id: 'name', label: 'Name' },
                            { id: 'status', label: 'Status' },
                            { id: 'tasks', label: 'Open tasks' },
                        ]}
                    />
                </label>
                <div className="ml-auto flex items-center gap-1 text-sm">
                    <button type="button" onClick={() => setTiles(false)} aria-pressed={!tiles} className={`px-2 py-1 rounded ${!tiles ? 'text-ink font-semibold' : 'text-mute hover:text-ink'}`}>Rows</button>
                    <button type="button" onClick={() => setTiles(true)} aria-pressed={tiles} className={`px-2 py-1 rounded ${tiles ? 'text-ink font-semibold' : 'text-mute hover:text-ink'}`}>Tiles</button>
                </div>
            </div>

            {list.length === 0 ? (
                <div className="py-12 border-t border-line">
                    <Empty>No project matches these filters.</Empty>
                    <button type="button" onClick={() => { setCat('all'); setRunning(false); }} className="text-sm underline underline-offset-2 hover:no-underline">Show all projects</button>
                </div>
            ) : tiles ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-2">{list.map((p) => <ProjectTile key={p.id} p={p} onOpen={sheet.open} />)}</div>
            ) : (
                <div className="border-t border-ink">{list.map((p) => <ProjectRow key={p.id} p={p} onOpen={sheet.open} />)}</div>
            )}
        </div>
    );
}
