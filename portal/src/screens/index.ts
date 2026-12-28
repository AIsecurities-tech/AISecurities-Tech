/** Module id (from features/registry.ts) to its screen. A module without an entry shows the template page. */
import type { ComponentType } from 'react';
import * as Admin from './admin';
import * as Ai from './ai';
import * as As from './assets';
import * as Co from './compliance';
import * as F from './findings';
import * as O from './overview';
import * as T from './testing';

export const SCREENS: Record<string, ComponentType> = {
  dashboard: O.DashboardScreen, requests: O.RequestsScreen, clients: O.ClientsScreen, projects: O.ProjectsScreen,
  assets: As.AssetsScreen, 'attack-surface': As.AttackSurfaceScreen, domains: As.DomainsScreen, exposure: As.ExposureScreen,
  vapt: T.VaptScreen, 'web-apps': T.WebAppsScreen, apis: T.ApisScreen, network: T.NetworkScreen, servers: T.ServersScreen,
  cloud: T.CloudScreen, containers: T.ContainersScreen, devsecops: T.DevSecOpsScreen, identity: T.IdentityScreen, saas: T.SaasScreen,
  findings: F.FindingsScreen, remediation: F.RemediationScreen, 'threat-intel': F.ThreatIntelScreen, soc: F.SocScreen,
  compliance: Co.ComplianceScreen, evidence: Co.EvidenceScreen, reports: Co.ReportsScreen,
  'ai-dashboard': Ai.AiDashboardScreen, 'ai-providers': Ai.AiProvidersScreen, 'ai-assistant': Ai.AiAssistantScreen, 'ai-vuln': Ai.AiVulnScreen,
  'ai-domains': Ai.AiDomainsScreen, 'ai-cloud': Ai.AiCloudScreen, 'ai-api': Ai.AiApiScreen, llm: Ai.LlmScreen, 'ai-agents': Ai.AiAgentsScreen,
  'ai-data': Ai.AiDataScreen, 'ai-red-team': Ai.AiRedTeamScreen, 'ai-code': Ai.AiCodeScreen, 'ai-remediation': Ai.AiRemediationScreen,
  'ai-governance': Ai.AiGovernanceScreen, 'ai-knowledge': Ai.AiKnowledgeScreen, 'ai-automation': Ai.AiAutomationScreen, 'ai-usage': Ai.AiUsageScreen,
  scheduler: Admin.SchedulerScreen, integrations: Admin.IntegrationsScreen, billing: Admin.BillingScreen, users: Admin.UsersScreen, audit: Admin.AuditScreen, platform: Admin.PlatformScreen,
};
