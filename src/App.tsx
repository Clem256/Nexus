/** Coque de l'application : barre du haut, contenu centré, panneau de détail et palette. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { Moon, RefreshCw, Search, Sun } from 'lucide-react';
import { useNexus } from './store/store';
import { SheetContext } from './context/context';
import { useTheme } from './components/ui/ui';
import Palette from './components/CommandPanel';
import Overview from './views/Overview';
import Projects from './views/Projects';
import ProjectSheet from './views/ProjectSheet';
import Tasks from './views/Tasks';
import Ports from './views/Ports';
import Settings from './views/Settings';

const NAV = [
    { to: '/', label: 'Overview', end: true },
    { to: '/projects', label: 'Projects' },
    { to: '/tasks', label: 'Tasks' },
    { to: '/ports', label: 'Ports' },
    { to: '/settings', label: 'Settings' },
];

function TopBar({ onSearch }: { onSearch: () => void }) {
    const { scan, scanning } = useNexus();
    const [theme, toggleTheme] = useTheme();
    return (
        <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
            <div className="max-w-[1120px] mx-auto px-6 h-14 flex items-center gap-8">
                <span className="text-xl font-extrabold tracking-tight condensed">Nexus</span>
                <nav className="flex items-center gap-1 -mx-2" aria-label="Main">
                    {NAV.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            end={n.end}
                            className={({ isActive }) => `px-2 py-1 rounded text-base ${isActive ? 'text-ink font-semibold' : 'text-mute hover:text-ink'}`}
                        >
                            {n.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onSearch}
                        className="h-8 w-60 px-3 rounded border border-line bg-panel text-sm text-faint flex items-center gap-2 hover:border-mute"
                    >
                        <Search className="w-3.5 h-3.5" />
                        <span>Open or search</span>
                        <kbd className="ml-auto font-mono text-xs">⌘K</kbd>
                    </button>
                    <button type="button" onClick={scan} className="h-8 px-3 rounded border border-line text-sm font-medium flex items-center gap-1.5 hover:bg-ink/5">
                        <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />Scan
                    </button>
                    <button type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} className="w-8 h-8 rounded flex items-center justify-center text-mute hover:text-ink hover:bg-ink/5">
                        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </header>
    );
}

function Footer() {
    const { workspace } = useNexus();
    return (
        <footer className="max-w-[1120px] mx-auto px-6 mt-10"><div className="py-8 border-t border-line flex flex-wrap gap-x-8 gap-y-1 text-xs text-mute">
            <span className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${workspace.daemon.online ? 'bg-run' : 'bg-stop'}`} />
                Daemon {workspace.daemon.online ? 'running' : 'stopped'} on <span className="font-mono">:{workspace.daemon.port}</span>
            </span>
            <span>Watching <span className="font-mono">{workspace.root}</span> with {workspace.watcher}</span>
            <span className="ml-auto font-mono">{workspace.version}</span>
        </div></footer>
    );
}

export default function App() {
    const [palette, setPalette] = useState(false);
    const [sheetId, setSheetId] = useState<string | null>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPalette((v) => !v);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const open = useCallback((id: string) => setSheetId(id), []);
    const close = useCallback(() => setSheetId(null), []);
    const ctx = useMemo(() => ({ open, close }), [open, close]);

    return (
        <SheetContext.Provider value={ctx}>
            <TopBar onSearch={() => setPalette(true)} />
            <main className="max-w-[1120px] mx-auto px-6 pt-10">
                <Routes>
                    <Route path="/" element={<Overview />} />
                    <Route path="/projects" element={<Projects />} />
                    <Route path="/tasks" element={<Tasks />} />
                    <Route path="/ports" element={<Ports />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </main>
            <Footer />
            {sheetId && <ProjectSheet id={sheetId} onClose={close} />}
            {palette && <Palette onClose={() => setPalette(false)} />}
        </SheetContext.Provider>
    );
}
