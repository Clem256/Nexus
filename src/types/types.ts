export type Priority = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';
export type ProjectStatus = 'online' | 'conflict' | 'library' | 'inactive';
export type Category = 'rust' | 'web' | 'backend' | 'containerized';


export interface ActiveProcess {
    pid: number;
    port: number;
    protocol: 'TCP' | 'UDP';
    projectId: string;
    command: string;
    memoryMb: number;
    cpuPct: number;
    status: 'listening' | 'collision';
}

export interface Commit {
    sha: string;
    message: string;
    path: string;
    when: string;
}

export interface ConfiguredPort {
    port: number;
    source: string;
    key: string;
    status: 'active' | 'offline' | 'conflict';
}

export interface EnvLink {
    id: string;
    kind: 'github' | 'dev' | 'prod';
    label: string;
    href: string;
}

export interface FolderEntry {
    path: string;
    primary: boolean;
    repoCount: number;
}

export interface MetaItem {
    label: string;
    href?: string;
}

export interface MileStone {
    label: string;
    done: number;
    total: number;
}

export interface NexusSnapshot {
    workspace: Workspace;
    projects: Project[];
    tasks: Task[];
    processes: ActiveProcess[];
    staticPorts: StaticPort[];
    projectDetails: Record<string, ProjectDetail>;
    settings: Settings;
}

export interface Project {
    id: string;
    name: string;
    path: String;
    version?: string;
    port?: number;
    /** Badge text for portless projects (e.g., "Package v2.1.0") */
    badge?: string;
    /** Suggested port on startup (inactive project) */
    startPort?: number;
    conflictPort?: number;
    stack: Tag[];
    dashboardTags: Tag[];
    git: { branch: string; state: 'clean' | 'modified' | 'synced'; modified: number };
    /** Right element of the card's 1st Git row (replaces Git status if present) */
    gitRight?: MetaItem;
    /** Optional 2nd row of the card */
    row2?: { left: MetaItem; right?: MetaItem };
    milestone: MileStone;
    quickActions: [QuickAction, QuickAction];
    modifiedAt: string;
}

export interface ProjectProcess {
    port: number;
    label: string;
    pid: string;
    memoryMb: number;
    openUrl?: string;
}

export interface ProjectDetail {
    uncommitted: number;
    lastCommit: { sha: string; message: string; when: string };
    aheadBy: number;
    repoUrl: string;
    processes: ProjectProcess[];
    uptime: string;
    configuredPorts: ConfiguredPort[];
    envLinks: EnvLink[];
    commits: Commit[];
    todoPath: string;
}

export interface QuickAction {
    label: string;
    href?: string;
}

export interface Settings {
    folders: FolderEntry[];
    autoScan: boolean;
    ignored: string;
    ide: string;
    ideCommand: string;
    terminal: string;
    terminalArgs: string;
    twoWaySync: boolean;
    manifestName: 'TODO.md' | 'TASKS.md' | 'custom';
    customManifest: string;
    pollInterval: '1s' | '2s' | '5s' | 'manual';
    notifyCollision: boolean;
}

export interface StaticPort {
    id: string;
    port: number;
    projectId: string;
    file: string;
    fileIcon: 'doc' | 'code' | 'box';
    fileAnchor?: string;
    /** Line in the file where the port is declared ("Open File" button) */
    line?: number;
    key: string;
    note?: string;
    status: 'conflict' | 'offline' | 'active';
    conflictPid?: string;
}

export interface Task {
    id: string;
    projectId: string;
    title: string;
    scope?: string;
    tag?: string;
    priority: Priority;
    /** Displayed due date: "Today", "Tomorrow", "Immediate"… */
    due?: string;
    port?: number;
    done: boolean;
    /** "2h ago", "Yesterday" */
    doneAt?: string;
    doneToday?: boolean;
}

export interface Tag {
    label: string;
    href?: string;
}

export interface Workspace {
    root: string;
    version: string;
    appVersion: string;
    dbPath: string;
    daemon: { online: boolean; port: number};
    watcher: string;
    reposAddedThisMonth: number;
    telemetry: { socketBufferKb: number; latencyMs: number; droppedPackets: number; tap: string; platform: string };
}