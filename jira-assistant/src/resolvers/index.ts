import Resolver from "@forge/resolver";
import api, { route } from "@forge/api";
import {
  JiraProject,
  JiraUser,
  JiraIssue,
  IssueAnalysis,
} from "../frontend/types/jira";

const resolver = new Resolver();

// Получение всех проектов
resolver.define("getProjects", async (): Promise<JiraProject[]> => {
  try {
    const response = await api.asApp().requestJira(route`/rest/api/3/project`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const projects = await response.json();
    return projects.map((project: any) => ({
      id: project.id,
      key: project.key,
      name: project.name,
      avatarUrls: project.avatarUrls,
    }));
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw new Error("Failed to fetch projects");
  }
});

// Получение пользователей проекта
resolver.define(
  "getProjectUsers",
  async ({
    payload,
  }: {
    payload: { projectKey: string },
  }): Promise<JiraUser[]> => {
    try {
      const { projectKey } = payload;

      const response = await api
        .asApp()
        .requestJira(
          route`/rest/api/3/user/assignable/search?project=${projectKey}`
        );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const users = await response.json();
      return users.map((user: any) => ({
        accountId: user.accountId,
        displayName: user.displayName,
        emailAddress: user.emailAddress,
        active: user.active,
        avatarUrls: user.avatarUrls,
      }));
    } catch (error) {
      console.error("Error fetching project users:", error);
      throw new Error("Failed to fetch project users");
    }
  }
);

// Получение задач проекта
resolver.define(
  "getProjectIssues",
  async ({
    payload,
  }: {
    payload: { projectKey: string },
  }): Promise<JiraIssue[]> => {
    try {
      const { projectKey } = payload;

      const jql = `project = ${projectKey} ORDER BY updated DESC`;
      const response = await api
        .asApp()
        .requestJira(
          route`/rest/api/3/search?jql=${encodeURIComponent(
            jql
          )}&maxResults=100&fields=summary,status,assignee,priority,duedate,created,updated`
        );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.issues.map((issue: any) => ({
        id: issue.id,
        key: issue.key,
        fields: {
          summary: issue.fields.summary,
          status: {
            name: issue.fields.status.name,
            statusCategory: {
              key: issue.fields.status.statusCategory.key,
            },
          },
          assignee: issue.fields.assignee
            ? {
                accountId: issue.fields.assignee.accountId,
                displayName: issue.fields.assignee.displayName,
                emailAddress: issue.fields.assignee.emailAddress,
                active: issue.fields.assignee.active,
              }
            : null,
          priority: {
            name: issue.fields.priority.name,
            id: issue.fields.priority.id,
          },
          duedate: issue.fields.duedate || null,
          created: issue.fields.created,
          updated: issue.fields.updated,
        },
      }));
    } catch (error) {
      console.error("Error fetching project issues:", error);
      throw new Error("Failed to fetch project issues");
    }
  }
);

// Назначение исполнителя задаче
resolver.define(
  "assignIssue",
  async ({
    payload,
  }: {
    payload: { issueKey: string, assigneeId: string },
  }): Promise<{ success: boolean, message: string }> => {
    try {
      const { issueKey, assigneeId } = payload;

      const response = await api
        .asApp()
        .requestJira(route`/rest/api/3/issue/${issueKey}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fields: {
              assignee: {
                accountId: assigneeId,
              },
            },
          }),
        });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true, message: "Issue assigned successfully" };
    } catch (error) {
      console.error("Error assigning issue:", error);
      throw new Error("Failed to assign issue");
    }
  }
);

// Обновление приоритета задачи
resolver.define(
  "updateIssuePriority",
  async ({
    payload,
  }: {
    payload: { issueKey: string, priorityName: string },
  }): Promise<{ success: boolean, message: string }> => {
    try {
      const { issueKey, priorityName } = payload;

      const priorityMap: { [key: string]: string } = {
        Highest: "1",
        High: "2",
        Medium: "3",
        Low: "4",
        Lowest: "5",
      };

      const priorityId = priorityMap[priorityName] || "3";

      const response = await api
        .asApp()
        .requestJira(route`/rest/api/3/issue/${issueKey}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fields: {
              priority: {
                id: priorityId,
              },
            },
          }),
        });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true, message: "Issue priority updated successfully" };
    } catch (error) {
      console.error("Error updating issue priority:", error);
      throw new Error("Failed to update issue priority");
    }
  }
);

// Массовое назначение задач
resolver.define(
  "autoAssignUnassigned",
  async ({
    payload,
  }: {
    payload: { projectKey: string },
  }): Promise<{ success: boolean, message: string, results: any[] }> => {
    try {
      const { projectKey } = payload;

      // Получаем неназначенные задачи
      const jql = `project = ${projectKey} AND assignee is EMPTY`;
      const issuesResponse = await api
        .asApp()
        .requestJira(
          route`/rest/api/3/search?jql=${encodeURIComponent(
            jql
          )}&maxResults=50&fields=key`
        );

      if (!issuesResponse.ok) {
        throw new Error(`HTTP error! status: ${issuesResponse.status}`);
      }

      const issuesData = await issuesResponse.json();
      const unassignedIssues = issuesData.issues;

      // Получаем активных пользователей
      const usersResponse = await api
        .asApp()
        .requestJira(
          route`/rest/api/3/user/assignable/search?project=${projectKey}`
        );

      if (!usersResponse.ok) {
        throw new Error(`HTTP error! status: ${usersResponse.status}`);
      }

      const users = await usersResponse.json();
      const activeUsers = users.filter((user: any) => user.active);

      if (activeUsers.length === 0) {
        throw new Error("No active users found in project");
      }

      // Назначаем задачи
      const results = [];

      for (const issue of unassignedIssues) {
        const randomUser =
          activeUsers[Math.floor(Math.random() * activeUsers.length)];

        try {
          const assignResponse = await api
            .asApp()
            .requestJira(route`/rest/api/3/issue/${issue.key}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                fields: {
                  assignee: {
                    accountId: randomUser.accountId,
                  },
                },
              }),
            });

          results.push({
            issueKey: issue.key,
            assignee: randomUser.displayName,
            success: assignResponse.ok,
          });
        } catch (error) {
          results.push({
            issueKey: issue.key,
            error: error instanceof Error ? error.message : String(error),
            success: false,
          });
        }
      }

      const successfulAssignments = results.filter((r) => r.success).length;
      return {
        success: true,
        message: `Assigned ${successfulAssignments} out of ${unassignedIssues.length} issues`,
        results,
      };
    } catch (error) {
      console.error("Error in auto-assign:", error);
      throw new Error("Failed to auto-assign issues");
    }
  }
);

// Анализ задачи
resolver.define(
  "analyzeIssue",
  async ({
    payload,
  }: {
    payload: { issue: JiraIssue },
  }): Promise<IssueAnalysis> => {
    try {
      const { issue } = payload;

      const analysis: IssueAnalysis = {
        isProblematic: false,
        problemType: null,
        priorityScore: 0,
      };

      // Проверка на отсутствие исполнителя
      if (!issue.fields.assignee) {
        analysis.isProblematic = true;
        analysis.problemType = "unassigned";
      }

      // Проверка на низкий приоритет + близкий дедлайн
      if (issue.fields.duedate) {
        const dueDate = new Date(issue.fields.duedate);
        const today = new Date();
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24)
        );

        const isLowPriority = ["Low", "Lowest"].includes(
          issue.fields.priority.name
        );
        const isNearDeadline = daysUntilDue <= 7;

        if (isLowPriority && isNearDeadline) {
          analysis.isProblematic = true;
          analysis.problemType = "low_priority_deadline";
        }
      }

      return analysis;
    } catch (error) {
      console.error("Error analyzing issue:", error);
      throw new Error("Failed to analyze issue");
    }
  }
);

export const handler = resolver.getDefinitions();
