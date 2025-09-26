import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Tooltip,
  Box,
  Button,
  CircularProgress,
} from "@mui/material";
import { AssignmentInd, Warning } from "@mui/icons-material";
import { useStore } from "../store";
import { useJiraApi } from "../hooks/useJiraApi";
import { JiraIssue, IssueAnalysis } from "../types/jira";

interface IssueWithAnalysis {
  issue: JiraIssue;
  analysis: IssueAnalysis | null;
  loading: boolean;
}

export const IssueList: React.FC = () => {
  const { issues, openFixModal } = useStore();
  const { analyzeIssue } = useJiraApi();
  const [issuesWithAnalysis, setIssuesWithAnalysis] = useState<
    IssueWithAnalysis[]
  >([]);

  useEffect(() => {
    const loadAnalyses = async () => {
      const analyses = await Promise.all(
        issues.map(async (issue) => {
          try {
            const analysis = await analyzeIssue(issue);
            return { issue, analysis, loading: false };
          } catch (error) {
            console.error("Error analyzing issue:", error);
            return {
              issue,
              analysis: {
                isProblematic: false,
                problemType: null,
                priorityScore: 0,
              },
              loading: false,
            };
          }
        })
      );
      setIssuesWithAnalysis(analyses);
    };

    if (issues.length > 0) {
      loadAnalyses();
    }
  }, [issues, analyzeIssue]);

  const getProblemIcon = (analysis: IssueAnalysis | null) => {
    if (!analysis?.isProblematic) return null;

    switch (analysis.problemType) {
      case "unassigned":
        return (
          <Tooltip title="Unassigned issue">
            <AssignmentInd color="error" />
          </Tooltip>
        );
      case "low_priority_deadline":
        return (
          <Tooltip title="Low priority with near deadline">
            <Warning color="warning" />
          </Tooltip>
        );
      default:
        return null;
    }
  };

  if (issuesWithAnalysis.length === 0) {
    return <div>Loading issues...</div>;
  }

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Key</TableCell>
            <TableCell>Summary</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Assignee</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {issuesWithAnalysis.map(({ issue, analysis, loading }) => (
            <TableRow key={issue.id}>
              <TableCell>{issue.key}</TableCell>
              <TableCell>
                <Box display="flex" alignItems="center" gap={1}>
                  {loading ? (
                    <CircularProgress size={16} />
                  ) : (
                    getProblemIcon(analysis)
                  )}
                  {issue.fields.summary}
                </Box>
              </TableCell>
              <TableCell>
                <Chip label={issue.fields.status.name} size="small" />
              </TableCell>
              <TableCell>
                {issue.fields.assignee?.displayName || "Unassigned"}
              </TableCell>
              <TableCell>
                <Chip
                  label={issue.fields.priority.name}
                  size="small"
                  color={
                    issue.fields.priority.name === "High"
                      ? "error"
                      : issue.fields.priority.name === "Medium"
                      ? "warning"
                      : "default"
                  }
                />
              </TableCell>
              <TableCell>
                {analysis?.isProblematic && (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => openFixModal(issue)}
                  >
                    Fix
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
