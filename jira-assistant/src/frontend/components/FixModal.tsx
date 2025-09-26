import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useStore } from "../store";
import { useJiraApi } from "../hooks/useJiraApi";
import { IssueAnalysis } from "../types/jira";

export const FixModal: React.FC = () => {
  const { selectedIssue, fixModalOpen, closeFixModal, users } = useStore();
  const { assignIssue, updateIssuePriority, analyzeIssue } = useJiraApi();
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<IssueAnalysis | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);

  useEffect(() => {
    if (selectedIssue && fixModalOpen) {
      loadAnalysis();
    }
  }, [selectedIssue, fixModalOpen]);

  const loadAnalysis = async () => {
    if (!selectedIssue) return;

    setIsLoadingAnalysis(true);
    try {
      const result = await analyzeIssue(selectedIssue);
      setAnalysis(result);
    } catch (err) {
      console.error("Error analyzing issue:", err);
      setAnalysis({
        isProblematic: false,
        problemType: null,
        priorityScore: 0,
      });
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  if (!selectedIssue) return null;

  const activeUsers = users.filter((user) => user.active);

  const handleFix = async () => {
    if (!selectedIssue || !analysis) return;

    setIsSubmitting(true);
    setError(null);

    try {
      if (analysis.problemType === "unassigned" && selectedAssignee) {
        await assignIssue(selectedIssue.key, selectedAssignee);
      } else if (
        analysis.problemType === "low_priority_deadline" &&
        selectedPriority
      ) {
        await updateIssuePriority(selectedIssue.key, selectedPriority);
      }
      closeFixModal();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply fix");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedAssignee("");
    setSelectedPriority("");
    setError(null);
    setAnalysis(null);
  };

  const handleClose = () => {
    closeFixModal();
    resetForm();
  };

  const getDialogTitle = () => {
    if (!analysis) return "Analyzing Issue...";

    switch (analysis.problemType) {
      case "unassigned":
        return "Assign Issue";
      case "low_priority_deadline":
        return "Adjust Priority";
      default:
        return "Fix Issue";
    }
  };

  if (isLoadingAnalysis) {
    return (
      <Dialog open={fixModalOpen} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogContent>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            py={4}
          >
            <CircularProgress />
            <Typography variant="body1" sx={{ ml: 2 }}>
              Analyzing issue...
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={fixModalOpen} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{getDialogTitle()}</DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Issue: {selectedIssue.key} - {selectedIssue.fields.summary}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Problem:{" "}
            {analysis?.problemType === "unassigned"
              ? "No assignee"
              : analysis?.problemType === "low_priority_deadline"
              ? "Low priority with near deadline"
              : "No issues detected"}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {analysis?.problemType === "unassigned" && (
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Assign to</InputLabel>
            <Select
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              label="Assign to"
            >
              {activeUsers.map((user) => (
                <MenuItem key={user.accountId} value={user.accountId}>
                  {user.displayName} ({user.emailAddress})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {analysis?.problemType === "low_priority_deadline" && (
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>New Priority</InputLabel>
            <Select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              label="New Priority"
            >
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Highest">Highest</MenuItem>
            </Select>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Current priority: {selectedIssue.fields.priority.name}
            </Typography>
          </FormControl>
        )}

        {analysis && !analysis.isProblematic && (
          <Alert severity="info">No issues detected for this task.</Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={handleFix}
          variant="contained"
          disabled={
            isSubmitting ||
            !analysis?.isProblematic ||
            (!selectedAssignee && !selectedPriority)
          }
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
        >
          {isSubmitting ? "Applying..." : "Apply Fix"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
