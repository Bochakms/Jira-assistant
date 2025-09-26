import { create } from 'zustand';
import { JiraIssue, JiraProject, JiraUser } from '../types/jira';

interface AppState {
  issues: JiraIssue[];
  projects: JiraProject[];
  users: JiraUser[];
  currentProject: string | null;
  loading: boolean;
  error: string | null;
  selectedIssue: JiraIssue | null;
  fixModalOpen: boolean;

  setIssues: (issues: JiraIssue[]) => void;
  setProjects: (projects: JiraProject[]) => void;
  setUsers: (users: JiraUser[]) => void;
  setCurrentProject: (projectKey: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  openFixModal: (issue: JiraIssue) => void;
  closeFixModal: () => void;
  updateIssue: (issueKey: string, updates: Partial<JiraIssue['fields']>) => void;
}

export const useStore = create<AppState>((set, get) => ({
  issues: [],
  projects: [],
  users: [],
  currentProject: null,
  loading: false,
  error: null,
  selectedIssue: null,
  fixModalOpen: false,

  setIssues: (issues) => set({ issues }),
  setProjects: (projects) => set({ projects }),
  setUsers: (users) => set({ users }),
  setCurrentProject: (projectKey) => set({ currentProject: projectKey }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  
  openFixModal: (issue) => set({ selectedIssue: issue, fixModalOpen: true }),
  closeFixModal: () => set({ selectedIssue: null, fixModalOpen: false }),
  
  updateIssue: (issueKey, updates) => {
    const { issues } = get();
    const updatedIssues = issues.map(issue => 
      issue.key === issueKey 
        ? { ...issue, fields: { ...issue.fields, ...updates } }
        : issue
    );
    set({ issues: updatedIssues });
  }
}));