import { invoke } from '@forge/bridge';
import { JiraIssue, JiraProject, JiraUser, IssueAnalysis } from '../types/jira';

export const useJiraApi = () => {
  const fetchProjects = async (): Promise<JiraProject[]> => {
    return await invoke('getProjects');
  };

  const fetchProjectUsers = async (projectKey: string): Promise<JiraUser[]> => {
    return await invoke('getProjectUsers', { projectKey });
  };

  const fetchProjectIssues = async (projectKey: string): Promise<JiraIssue[]> => {
    return await invoke('getProjectIssues', { projectKey });
  };

  const assignIssue = async (issueKey: string, assigneeId: string): Promise<{ success: boolean; message: string }> => {
    return await invoke('assignIssue', { issueKey, assigneeId });
  };

  const updateIssuePriority = async (issueKey: string, priorityName: string): Promise<{ success: boolean; message: string }> => {
    return await invoke('updateIssuePriority', { issueKey, priorityName });
  };

  const autoAssignUnassigned = async (projectKey: string): Promise<{ success: boolean; message: string; results: any[] }> => {
    return await invoke('autoAssignUnassigned', { projectKey });
  };

  const analyzeIssue = async (issue: JiraIssue): Promise<IssueAnalysis> => {
    return await invoke('analyzeIssue', { issue });
  };

  return {
    fetchProjects,
    fetchProjectUsers,
    fetchProjectIssues,
    assignIssue,
    updateIssuePriority,
    autoAssignUnassigned,
    analyzeIssue
  };
};