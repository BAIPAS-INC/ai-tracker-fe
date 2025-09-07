import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, Target, Settings, Clock, BarChart3, Users } from "lucide-react";
import { useEffect } from "react";
import { getTaskById } from "@/lib/api";

interface Task {
  effortSavedHrs: number;
  effortSavedPercent: number;
  id: string | number;
  devName: string;
  employeeId: string;
  projectId: string | number;
  pmId: string | number;
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";
  reviewerName: string;
  userStoryId: string;
  jiraId: string;
  sdlcPhase: string;
  useCase: string;
  useCaseDetails: string;
  userStoryDetails: string;
  toolUsed: string;
  inputsGiven: string;
  numRePrompts: number;
  comparisonWithOther: string;
  licenseType: string;
  estimatedTimeHrs: number;
  timeUsingToolHrs: number;
  timeReviewingHrs: number;
  timeReworkHrs: number;
  reportingHrs: number;
  actualCoveragePercent: number;
  reasonNotMeetingCoverage: string;
  actualAccuracyPercent: number;
  reasonNotMeetingAccuracy: string;
  utilizationOfSavedCapacity: string;
  reasonNotMeetingEffortSaved: string;
  numOfResources: number;
  resourceNames: string;
  updates: string;
  stepsToAchieve100: string;
  createdAt?: string;
  dateOfEntry?: string;
  reviewerComments?: string;
  // Optionally add any other API fields you use
}

interface TaskDetailsModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  taskId?: string;
}

export const TaskDetailsModal = ({ task, isOpen, onClose, taskId }: TaskDetailsModalProps) => {
  if (!task) return null;

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: "bg-success/10 text-success border-success/20",
      submitted: "bg-warning/10 text-warning border-warning/20", 
      rejected: "bg-destructive/10 text-destructive border-destructive/20",
      draft: "bg-muted text-muted-foreground"
    };
    return variants[status as keyof typeof variants] || variants.draft;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Task Details - {task.userStoryId}</span>
             <Badge className={getStatusBadge(task.status)}>
                {task.status.charAt(0).toUpperCase() + task.status.slice(1).toLowerCase()}
              </Badge>
          </DialogTitle>
        </DialogHeader>

        {/* Auto-calculated Summary */}
        <Card className="bg-gradient-to-r from-primary/5 to-info/5 border-primary/20">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <p className="text-muted-foreground">Estimated Time</p>
                <p className="text-xl font-bold text-primary">{task.estimatedTimeHrs}h</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground">Actual Time</p>
                <p className="text-xl font-bold">{task.timeUsingToolHrs.toFixed(1)}h</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground">Effort Saved</p>
                <p className="text-xl font-bold text-success">{task.effortSavedHrs?.toFixed(1)}h</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground">Efficiency Gain</p>
                <p className="text-xl font-bold text-success">{task.effortSavedPercent?.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Identity & Context */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Identity & Context</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Developer Name</p>
                  <p>{task.devName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Employee ID</p>
                  <p>{task.employeeId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Project ID</p>
                  <p>{task.projectId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Manager ID</p>
                  <p>{task.pmId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date of Entry</p>
                  <p>{task.dateOfEntry}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Work Item & Use Case */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Work Item & Use Case</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">User Story ID</p>
                  <p>{task.userStoryId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">JIRA ID</p>
                  <p>{task.jiraId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">SDLC Phase</p>
                  <p>{task.sdlcPhase}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Use Case</p>
                  <p>{task.useCase}</p>
                </div>
              </div>
              {task.useCaseDetails && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Use Case Details</p>
                  <p className="whitespace-pre-wrap">{task.useCaseDetails}</p>
                </div>
              )}
              {task.userStoryDetails && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">User Story Details</p>
                  <p className="whitespace-pre-wrap">{task.userStoryDetails}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Interaction */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>AI Interaction</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tool Used</p>
                  <p>{task.toolUsed}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Number of Re-prompts</p>
                  <p>{task.numRePrompts}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">License Type</p>
                  <p>{task.licenseType}</p>
                </div>
              </div>
              {task.inputsGiven && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Inputs Given</p>
                  <p className="whitespace-pre-wrap">{task.inputsGiven}</p>
                </div>
              )}
              {task.comparisonWithOther && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Comparison with Other Tools</p>
                  <p className="whitespace-pre-wrap">{task.comparisonWithOther}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quality & Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Quality & Outcomes</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Actual Coverage</p>
                  <p>{task.actualCoveragePercent}%</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Actual Accuracy</p>
                  <p>{task.actualAccuracyPercent}%</p>
                </div>
              </div>
              {task.reasonNotMeetingCoverage && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Coverage Reason</p>
                  <p className="whitespace-pre-wrap">{task.reasonNotMeetingCoverage}</p>
                </div>
              )}
              {task.reasonNotMeetingAccuracy && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Accuracy Reason</p>
                  <p className="whitespace-pre-wrap">{task.reasonNotMeetingAccuracy}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team & Updates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Team & Updates</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Number of Resources</p>
                  <p>{task.numOfResources}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Resource Names</p>
                  <p>{task.resourceNames}</p>
                </div>
              </div>
              {task.updates && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Updates</p>
                  <p className="whitespace-pre-wrap">{task.updates}</p>
                </div>
              )}
              {task.stepsToAchieve100 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">How 100% Coverage & Accuracy Was Achieved</p>
                  <p className="whitespace-pre-wrap">{task.stepsToAchieve100}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reviewer Comments (if available) */}
          {task.reviewerComments && (
            <Card>
              <CardHeader>
                <CardTitle>Reviewer Comments</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{task.reviewerComments}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};