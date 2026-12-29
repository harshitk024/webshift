import type { ComponentType } from 'react'
import { BarChart3, FolderKanban, Inbox, Settings, Wrench } from 'lucide-react'
import InsightsModule from './InsightsModule'

// Modular admin: add a module = create its component + one entry here.
// status 'soon' shows it in the sidebar as upcoming (not clickable yet).
export type AdminModule = {
  id: string
  label: string
  icon: ComponentType<{ size?: number; className?: string }>
  status: 'live' | 'soon'
  component?: ComponentType
}

export const adminModules: AdminModule[] = [
  { id: 'insights', label: 'Insights', icon: BarChart3, status: 'live', component: InsightsModule },
  { id: 'projects', label: 'Projects', icon: FolderKanban, status: 'soon' },
  { id: 'services', label: 'Services', icon: Wrench, status: 'soon' },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox, status: 'soon' },
  { id: 'settings', label: 'Settings', icon: Settings, status: 'soon' },
]
