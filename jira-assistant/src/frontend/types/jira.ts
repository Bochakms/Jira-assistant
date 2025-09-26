export interface JiraUser {
  accountId: string;
  displayName: string;
  emailAddress: string;
  active: boolean;
  avatarUrls?: any;
}

export interface JiraProject {
  id: string;
  key: string;
  name: string;
  avatarUrls?: any;
}

export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    status: {
      name: string;
      statusCategory: {
        key: string;
      };
    };
    assignee: JiraUser | null;
    priority: {
      name: string;
      id: string;
    };
    duedate: string | null;
    created: string;
    updated: string;
  };
}

export interface IssueAnalysis {
  isProblematic: boolean;
  problemType: 'unassigned' | 'low_priority_deadline' | null;
  priorityScore: number;
}