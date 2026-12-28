/** Data model of the demo. Field names follow the backend finding and asset model so screens can
 *  switch to the real API later without changing shape. */
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type FindingStatus = 'draft' | 'open' | 'in_remediation' | 'fix_submitted' | 'retest_requested' | 'fixed' | 'risk_accepted' | 'false_positive';
export type Module = 'web' | 'api' | 'cloud' | 'network' | 'server' | 'container' | 'code' | 'identity' | 'domain' | 'saas' | 'ai';
export type Provider = 'aws' | 'azure' | 'gcp' | 'oci' | 'alibaba';
export type AssetType = 'domain' | 'url' | 'api' | 'ip_range' | 'cloud_account' | 'repository' | 'image' | 'server' | 'ai_app';
export type OwnershipState = 'pending' | 'verified' | 'approved';

export interface Client { id: string; name: string; industry: string; region: string; plan: 'Starter' | 'Growth' | 'Business' | 'Enterprise'; currency: 'INR' | 'USD'; contact: string; analyst: string; status: 'active' | 'suspended'; since: string }
export interface Asset { id: string; clientId: string; type: AssetType; target: string; environment: 'production' | 'staging' | 'development'; criticality: 'high' | 'medium' | 'low'; owner: string; state: OwnershipState; method: 'dns' | 'file' | 'cloud_role' | 'repo'; tags: string[]; addedAt: string }
export interface Comment { id: string; author: string; kind: 'staff' | 'client'; at: string; body: string }
export interface Finding {
  id: string; clientId: string; assetId: string; module: Module; title: string; plainTitle: string; severity: Severity; status: FindingStatus;
  cvss: number; epss: number; kev: boolean; cwe: string; owasp?: string; cve?: string; cis?: string; provider?: Provider;
  risk: number; what: string; why: string; could: string; fix: string; evidence: string; firstSeen: string; lastSeen: string; due: string;
  owner?: string; comments: Comment[]; acceptance?: { reason: string; by: string; until: string }; ai?: { summary: string; rootCause: string; steps: string[]; verified: boolean };
}
export interface Scan { id: string; clientId: string; assetId: string; profile: 'quick' | 'blackbox' | 'api' | 'cloud' | 'code' | 'network'; status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'; progress: number; startedAt: string; finishedAt?: string; findings: number; requestedBy: string; worker: string }
export interface Engagement { id: string; clientId: string; title: string; type: string; status: 'planning' | 'active' | 'reporting' | 'closed'; start: string; end: string; team: string[]; progress: number; scopeId: string }
export interface Scope { id: string; clientId: string; title: string; assetIds: string[]; window: string; profiles: string[]; emergency: string; signedBy: string; signedAt: string; sha256: string; status: 'signed' | 'draft' | 'expired' }
export interface Report { id: string; clientId: string; title: string; kind: 'executive' | 'technical' | 'compliance' | 'retest' | 'cloud' | 'ai'; status: 'draft' | 'published'; createdAt: string; publishedAt?: string; author: string; findingIds: string[]; score: number; sha256: string; framework?: string }
export interface CloudAccount { id: string; clientId: string; provider: Provider; name: string; accountRef: string; regions: string[]; status: 'connected' | 'error' | 'pending'; lastScan: string; score: number; resources: number }
export interface Request { id: string; clientId: string; kind: 'assessment' | 'retest' | 'support'; title: string; status: 'requested' | 'approved' | 'scheduled' | 'completed' | 'declined'; by: string; at: string; findingId?: string }
export interface User { id: string; name: string; email: string; role: string; clientId?: string; mfa: boolean; lastActive: string; status: 'active' | 'invited' | 'disabled' }
export interface AuditEvent { id: number; clientId: string; at: string; actor: string; action: string; target: string; hash: string; prev: string }
export interface Notification { id: string; clientId: string; at: string; title: string; body: string; read: boolean; link: string }
export interface Integration { id: string; name: string; category: string; connected: boolean; detail: string }
export interface Schedule { id: string; clientId: string; name: string; profile: string; cadence: string; window: string; nextRun: string; enabled: boolean }
export interface Incident { id: string; clientId: string; title: string; severity: Severity; status: 'new' | 'investigating' | 'contained' | 'closed'; opened: string; tactic: string; timeline: { at: string; text: string }[] }
export interface Cve { id: string; title: string; cvss: number; epss: number; kev: boolean; published: string; matchedAssets: string[]; product: string }
export interface Invoice { id: string; clientId: string; period: string; amount: number; currency: 'INR' | 'USD'; status: 'paid' | 'due' | 'overdue' }
export interface AiProvider { id: string; name: string; status: 'connected' | 'not_connected' | 'degraded'; models: string[]; keyHint: string; latencyMs: number; requests30d: number; cost30d: number; role: 'primary' | 'fallback' | 'private' | 'off' }
export interface AiSystem { id: string; clientId: string; kind: 'chatbot' | 'llm_feature' | 'model' | 'agent' | 'ai_api'; name: string; provider: string; owner: string; environment: string; risk: number; findings: number; detail: string; permissions?: string[]; humanApproval?: boolean }
export interface AiFinding { id: string; clientId: string; systemId: string; category: 'LLM security' | 'AI API security' | 'Model security' | 'AI agent security' | 'Data security' | 'RAG security' | 'Infrastructure' | 'Governance'; title: string; severity: Severity; owasp: string; status: 'open' | 'fixed' | 'in_remediation' }
export interface AiRun { id: string; at: string; task: string; clientId: string; provider: string; model: string; tokensIn: number; tokensOut: number; cost: number; status: 'approved' | 'pending' | 'rejected'; output: string }
export interface Control { id: string; framework: string; ref: string; title: string; modules: Module[] }
export interface Evidence { id: string; clientId: string; name: string; kind: string; size: string; sha256: string; addedBy: string; at: string; control?: string }
export interface Snapshot { score: number[]; critical: number[] }
