import React from "react";
import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Box,
  Avatar,
  LinearProgress,
} from "@mui/material";
import {
  Person,
  Assignment,
  TrendingUp,
  CheckCircle,
} from "@mui/icons-material";
import { useStore } from "../store";

export const TeamManagement: React.FC = () => {
  const { users, issues } = useStore();

  const getUserStats = (userAccountId: string) => {
    const userIssues = issues.filter(
      (issue) => issue.fields.assignee?.accountId === userAccountId
    );

    const completedIssues = userIssues.filter(
      (issue) => issue.fields.status.statusCategory.key === "done"
    ).length;

    const activeIssues = userIssues.filter(
      (issue) => issue.fields.status.statusCategory.key !== "done"
    ).length;

    const activityScore = Math.min(
      (userIssues.length / Math.max(issues.length / users.length, 1)) * 100,
      100
    );

    return {
      totalIssues: userIssues.length,
      completedIssues,
      activeIssues,
      activityScore,
    };
  };

  const sortedUsers = [...users].sort((a, b) => {
    const statsA = getUserStats(a.accountId);
    const statsB = getUserStats(b.accountId);
    return statsB.totalIssues - statsA.totalIssues;
  });

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Team Management
      </Typography>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Team Member</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned Issues</TableCell>
              <TableCell>Completed</TableCell>
              <TableCell>Activity Level</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedUsers.map((user) => {
              const stats = getUserStats(user.accountId);
              const isActive = user.active && stats.activeIssues > 0;

              return (
                <TableRow key={user.accountId}>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {user.displayName.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {user.displayName}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {user.emailAddress}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Chip
                      icon={<Person />}
                      label={user.active ? "Active" : "Inactive"}
                      color={user.active ? "success" : "default"}
                      size="small"
                      variant={user.active ? "filled" : "outlined"}
                    />
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Assignment color="action" fontSize="small" />
                      <Typography>{stats.totalIssues} total</Typography>
                      <Chip
                        label={`${stats.activeIssues} active`}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircle color="success" fontSize="small" />
                      <Typography color="success.main">
                        {stats.completedIssues} completed
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <TrendingUp
                        color={isActive ? "success" : "disabled"}
                        fontSize="small"
                      />{" "}
                      <Box sx={{ width: "100%", mr: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={stats.activityScore}
                          color={isActive ? "success" : "inherit"}
                        />
                      </Box>
                      <Typography variant="body2" color="textSecondary">
                        {Math.round(stats.activityScore)}%
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {users.length === 0 && (
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Typography color="textSecondary">
            No team members found. Select a project to load team data.
          </Typography>
        </Box>
      )}
    </Paper>
  );
};
