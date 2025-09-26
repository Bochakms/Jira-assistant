import React from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useStore } from "../store";
import { useJiraApi } from "../hooks/useJiraApi";
import { StatisticsPanel } from "./StatisticsPanel";
import { IssueList } from "./IssueList";

export const Dashboard: React.FC = () => {
  const {
    projects,
    currentProject,
    setCurrentProject,
    users,
    setUsers,
    setIssues,
  } = useStore();
  const { fetchProjectUsers, fetchProjectIssues } = useJiraApi();

  const handleProjectChange = async (projectKey: string) => {
    setCurrentProject(projectKey);

    const [projectUsers, projectIssues] = await Promise.all([
      fetchProjectUsers(projectKey),
      fetchProjectIssues(projectKey),
    ]);

    setUsers(projectUsers);
    setIssues(projectIssues);
  };

  const handleAutoAssign = async () => {
    const { issues, users: projectUsers } = useStore.getState();
    const unassignedIssues = issues.filter((issue) => !issue.fields.assignee);
    const activeUsers = projectUsers.filter((user) => user.active);

    for (const issue of unassignedIssues) {
      const randomUser =
        activeUsers[Math.floor(Math.random() * activeUsers.length)];
    }
  };

  return (
    <Box>
      <StatisticsPanel />

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="h6">Project Management</Typography>

          <Box display="flex" gap={2}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Project</InputLabel>
              <Select
                value={currentProject || ""}
                onChange={(e) => handleProjectChange(e.target.value)}
                label="Project"
              >
                {projects.map((project) => (
                  <MenuItem key={project.id} value={project.key}>
                    {project.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              color="primary"
              onClick={handleAutoAssign}
            >
              Auto-assign Unassigned
            </Button>
          </Box>
        </Box>

        <IssueList />
      </Paper>
    </Box>
  );
};
