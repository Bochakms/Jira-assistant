import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  CircularProgress,
} from "@mui/material";
import { AssignmentInd, Warning, Schedule, People } from "@mui/icons-material";
import { useStore } from "../store";
import { useJiraApi } from "../hooks/useJiraApi";
import { JiraIssue, IssueAnalysis } from "../types/jira";

interface Statistics {
  totalIssues: number;
  unassignedIssues: number;
  nearDeadlineIssues: number;
  assignedUsers: number;
  unassignedPercentage: number;
  teamUtilization: number;
}

export const StatisticsPanel: React.FC = () => {
  const { issues, users } = useStore();
  const { analyzeIssue } = useJiraApi();
  const [statistics, setStatistics] = useState<Statistics>({
    totalIssues: 0,
    unassignedIssues: 0,
    nearDeadlineIssues: 0,
    assignedUsers: 0,
    unassignedPercentage: 0,
    teamUtilization: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calculateStatistics = async () => {
      if (issues.length === 0) {
        setStatistics({
          totalIssues: 0,
          unassignedIssues: 0,
          nearDeadlineIssues: 0,
          assignedUsers: 0,
          unassignedPercentage: 0,
          teamUtilization: 0,
        });
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const totalIssues = issues.length;
        const unassignedIssues = issues.filter(
          (issue) => !issue.fields.assignee
        ).length;

        const analyses = await Promise.all(
          issues.map((issue) => analyzeIssue(issue))
        );

        const nearDeadlineIssues = analyses.filter(
          (analysis) => analysis.problemType === "low_priority_deadline"
        ).length;

        const assignedUsers = users.filter((user) =>
          issues.some(
            (issue) => issue.fields.assignee?.accountId === user.accountId
          )
        ).length;

        setStatistics({
          totalIssues,
          unassignedIssues,
          nearDeadlineIssues,
          assignedUsers,
          unassignedPercentage:
            totalIssues > 0 ? (unassignedIssues / totalIssues) * 100 : 0,
          teamUtilization:
            users.length > 0 ? (assignedUsers / users.length) * 100 : 0,
        });
      } catch (error) {
        console.error("Error calculating statistics:", error);
        const totalIssues = issues.length;
        const unassignedIssues = issues.filter(
          (issue) => !issue.fields.assignee
        ).length;

        setStatistics({
          totalIssues,
          unassignedIssues,
          nearDeadlineIssues: 0,
          assignedUsers: users.filter((user) =>
            issues.some(
              (issue) => issue.fields.assignee?.accountId === user.accountId
            )
          ).length,
          unassignedPercentage:
            totalIssues > 0 ? (unassignedIssues / totalIssues) * 100 : 0,
          teamUtilization: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    calculateStatistics();
  }, [issues, users, analyzeIssue]);

  if (loading) {
    return (
      <Paper sx={{ p: 3, mb: 2 }}>
        <Box display="flex" justifyContent="center" alignItems="center" py={2}>
          <CircularProgress size={24} />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Calculating statistics...
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, mb: 2 }}>
      <Typography variant="h6" gutterBottom>
        Project Statistics
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h4" color="primary">
              {statistics.totalIssues}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total Issues
            </Typography>
          </Box>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ textAlign: "center" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <AssignmentInd color="error" />
              <Typography variant="h4" sx={{ ml: 1 }} color="error">
                {statistics.unassignedIssues}
              </Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">
              Unassigned
            </Typography>
            <LinearProgress
              variant="determinate"
              value={statistics.unassignedPercentage}
              color="error"
              sx={{ mt: 1 }}
            />
          </Box>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ textAlign: "center" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <Warning color="warning" />
              <Typography variant="h4" sx={{ ml: 1 }} color="warning.main">
                {statistics.nearDeadlineIssues}
              </Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">
              Near Deadline
            </Typography>
          </Box>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ textAlign: "center" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <People color="info" />
              <Typography variant="h4" sx={{ ml: 1 }} color="info.main">
                {statistics.assignedUsers}/{users.length}
              </Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">
              Active Team
            </Typography>
            <LinearProgress
              variant="determinate"
              value={statistics.teamUtilization}
              color="info"
              sx={{ mt: 1 }}
            />
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Chip
          icon={<AssignmentInd />}
          label={`${statistics.unassignedIssues} unassigned`}
          variant="outlined"
          color="error"
          size="small"
        />
        <Chip
          icon={<Warning />}
          label={`${statistics.nearDeadlineIssues} near deadline`}
          variant="outlined"
          color="warning"
          size="small"
        />
        <Chip
          icon={<Schedule />}
          label={`${statistics.totalIssues} total`}
          variant="outlined"
          color="primary"
          size="small"
        />
        <Chip
          icon={<People />}
          label={`${statistics.assignedUsers} active members`}
          variant="outlined"
          color="info"
          size="small"
        />
      </Box>
    </Paper>
  );
};
