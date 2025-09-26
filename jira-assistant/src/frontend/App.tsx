import React, { useEffect } from "react";
import { Tabs, Tab, Box, CircularProgress, Alert } from "@mui/material";
import { useStore } from "./store";
import { useJiraApi } from "./hooks/useJiraApi";
import { Dashboard } from "./components/Dashboard";
import { TeamManagement } from "./components/TeamManagement";
import { FixModal } from "./components/FixModal";

const App: React.FC = () => {
  const {
    loading,
    error,
    projects,
    currentProject,
    setCurrentProject,
    setProjects,
    setLoading,
    setError,
  } = useStore();
  const { fetchProjects } = useJiraApi();
  const [currentTab, setCurrentTab] = React.useState(0);

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      try {
        const projectList = await fetchProjects();
        setProjects(projectList);
        if (projectList.length > 0) {
          setCurrentProject(projectList[0].key);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  if (loading && projects.length === 0) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="200px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ width: "100%" }}>
      <Tabs
        value={currentTab}
        onChange={(_, newValue) => setCurrentTab(newValue)}
      >
        <Tab label="Dashboard" />
        <Tab label="Team Management" />
      </Tabs>

      <Box sx={{ p: 2 }}>
        {currentTab === 0 && <Dashboard />}
        {currentTab === 1 && <TeamManagement />}
      </Box>

      <FixModal />
    </Box>
  );
};

export default App;
