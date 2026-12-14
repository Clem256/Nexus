use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Tone {
    Primary,
    Secondary,
    Tertiary,
    Error,
    Outline,
    Neutral,
    Surface,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "UPPERCASE")]
pub enum Priority {
    Urgent,
    High,
    Normal,
    Low,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ProjectStatus {
    Online,
    Conflict,
    Library,
    Inactive,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Category {
    Rust,
    Web,
    Backend,
    Containerized,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ProjectIcon {
    Monitor,
    Globe,
    Chart,
    Lock,
    Settings,
    Network,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum MetaIcon {
    Github,
    Doc,
    Link,
    External,
    Layers,
    Box,
    Book,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ActionIcon {
    Code,
    Terminal,
    External,
    Download,
    Box,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "UPPERCASE")]
pub enum Protocol {
    Tcp,
    Udp,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ProcessStatus {
    Listening,
    Collision,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ActiveProcess {
    pub pid: u32,
    pub port: u16,
    pub protocol: Protocol,
    pub project_id: String,
    pub command: String,
    pub memory_mb: f64,
    pub cpu_pct: f64,
    pub status: ProcessStatus,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum CommitTone {
    Primary,
    Secondary,
    Neutral,
}

#[derive(Serialize, Clone, Debug)]
pub struct Commit {
    pub sha: String,
    pub message: String,
    pub path: String,
    pub when: String,
    pub tone: CommitTone,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum PortStatus {
    Active,
    Offline,
    Conflict,
}

#[derive(Serialize, Clone, Debug)]
pub struct ConfiguredPort {
    pub port: u16,
    pub source: String,
    pub key: String,
    pub status: PortStatus,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum EnvLinkKind {
    Github,
    Jira,
    Staging,
    Prod,
}

#[derive(Serialize, Clone, Debug)]
pub struct EnvBadge {
    pub label: String,
    pub tone: Tone,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub mono: Option<bool>,
}

#[derive(Serialize, Clone, Debug)]
pub struct EnvLink {
    pub id: String,
    pub kind: EnvLinkKind,
    pub label: String,
    pub href: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub badge: Option<EnvBadge>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct FolderEntry {
    pub path: String,
    pub primary: bool,
    #[serde(default)]
    pub repo_count: usize,
}

#[derive(Serialize, Clone, Debug)]
pub struct MetaItem {
    pub label: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub icon: Option<MetaIcon>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub href: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tone: Option<Tone>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub dot: Option<Tone>,
}

#[derive(Serialize, Clone, Debug)]
pub struct Milestone {
    pub label: String,
    pub done: usize,
    pub total: usize,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct NexusSnapshot {
    pub workspace: Workspace,
    pub projects: Vec<Project>,
    pub tasks: Vec<Task>,
    pub processes: Vec<ActiveProcess>,
    pub static_ports: Vec<StaticPort>,
    pub project_details: HashMap<String, ProjectDetail>,
    pub settings: Settings,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum GitState {
    Clean,
    Modified,
    Synced,
}

#[derive(Serialize, Clone, Debug)]
pub struct GitInfo {
    pub branch: String,
    pub state: GitState,
    pub modified: usize,
}

#[derive(Serialize, Clone, Debug)]
pub struct ProjectRow2 {
    pub left: MetaItem,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub right: Option<MetaItem>,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub id: String,
    pub name: String,
    pub path: String,
    pub icon: ProjectIcon,
    pub accent: Tone,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub version: Option<String>,
    pub categories: Vec<Category>,
    pub status: ProjectStatus,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub port: Option<u16>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub badge: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub start_port: Option<u16>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub conflict_port: Option<u16>,
    pub stack: Vec<Tag>,
    pub dashboard_tags: Vec<Tag>,
    pub git: GitInfo,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub git_right: Option<MetaItem>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub row2: Option<ProjectRow2>,
    pub milestone: Milestone,
    pub quick_actions: [QuickAction; 2],
    pub modified_at: String,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ProjectProcess {
    pub port: u16,
    pub label: String,
    pub pid: u32,
    pub memory_mb: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub open_url: Option<String>,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct LastCommit {
    pub sha: String,
    pub message: String,
    pub when: String,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ProjectDetail {
    pub uncommitted: usize,
    pub last_commit: LastCommit,
    pub ahead_by: usize,
    pub repo_url: String,
    pub processes: Vec<ProjectProcess>,
    pub uptime: String,
    pub configured_ports: Vec<ConfiguredPort>,
    pub env_links: Vec<EnvLink>,
    pub commits: Vec<Commit>,
    pub todo_path: String,
}

#[derive(Serialize, Clone, Debug)]
pub struct QuickAction {
    pub label: String,
    pub icon: ActionIcon,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub kbd: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tone: Option<Tone>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub folders: Vec<FolderEntry>,
    pub auto_scan: bool,
    pub ignored: String,
    pub ide: String,
    pub ide_command: String,
    pub terminal: String,
    pub terminal_args: String,
    pub two_way_sync: bool,
    pub manifest_name: String,
    pub custom_manifest: String,
    pub poll_interval: String,
    pub notify_collision: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Settings {
            folders: vec![FolderEntry {
                path: "~/Dev".into(),
                primary: true,
                repo_count: 0,
            }],
            auto_scan: true,
            ignored: "node_modules, target, .git, dist, build, .next".into(),
            ide: "vscode".into(),
            ide_command: "code .".into(),
            terminal: "terminal".into(),
            terminal_args: String::new(),
            two_way_sync: true,
            manifest_name: "TODO.md".into(),
            custom_manifest: ".nexus/tasks.json".into(),
            poll_interval: "2s".into(),
            notify_collision: true,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum FileIcon {
    Doc,
    Code,
    Box,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct StaticPort {
    pub id: String,
    pub port: u16,
    pub project_id: String,
    pub file: String,
    pub file_icon: FileIcon,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub file_anchor: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub line: Option<usize>,
    pub key: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub note: Option<String>,
    pub status: PortStatus,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub conflict_pid: Option<u32>,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum HintIcon {
    Clock,
    Alert,
    Zap,
}

#[derive(Serialize, Clone, Debug)]
pub struct TaskHint {
    pub icon: HintIcon,
    pub label: String,
    pub tone: Tone,
}

#[derive(Serialize, Clone, Debug)]
pub struct TaskFocus {
    pub order: usize,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hint: Option<TaskHint>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub note: Option<String>,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Task {
    pub id: String,
    pub project_id: String,
    pub title: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub scope: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub scope_tone: Option<Tone>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tag: Option<String>,
    pub priority: Priority,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub due: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub due_tone: Option<Tone>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub port: Option<String>,
    pub done: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub done_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub done_today: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub focus: Option<TaskFocus>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub highlight: Option<bool>,
}

#[derive(Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct NewTask {
    pub project_id: String,
    pub title: String,
    pub priority: Priority,
}

#[derive(Serialize, Clone, Debug)]
pub struct Tag {
    pub label: String,
    pub tone: Tone,
}

#[derive(Serialize, Clone, Debug)]
pub struct Daemon {
    pub online: bool,
    pub port: u16,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Telemetry {
    pub socket_buffer_kb: u32,
    pub latency_ms: f64,
    pub dropped_packets: u32,
    pub tap: String,
    pub platform: String,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Workspace {
    pub root: String,
    pub version: String,
    pub app_version: String,
    pub db_path: String,
    pub daemon: Daemon,
    pub watcher: String,
    pub repos_added_this_month: usize,
    pub telemetry: Telemetry,
}