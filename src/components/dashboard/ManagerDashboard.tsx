import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, XCircle, Clock, Search, Filter, TrendingUp, Users, BarChart3, Eye } from "lucide-react";

interface Task {
  id: string;
  devName: string;
  userStoryId: string;
  jiraId: string;
  sdlcPhase: string;
  useCase: string;
  toolUsed: string;
  estimatedTime: number;
  actualTime: number;
  effortSaved: number;
  effortSavedPercent: number;
  status: "draft" | "submitted" | "approved" | "rejected";
  dateCreated: string;
  coverage: number;
  accuracy: number;
  projectName: string;
  reviewerComments?: string;
}

interface ManagerDashboardProps {
  userName: string;
}

export const ManagerDashboard = ({ userName }: ManagerDashboardProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [reviewComments, setReviewComments] = useState("");
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      devName: "John Developer",
      userStoryId: "US-001",
      jiraId: "AI-001",
      sdlcPhase: "Development",
      useCase: "Code Generation",
      toolUsed: "GitHub Copilot",
      estimatedTime: 8,
      actualTime: 5.5,
      effortSaved: 2.5,
      effortSavedPercent: 31.25,
      status: "approved",
      dateCreated: "2024-01-15",
      coverage: 95,
      accuracy: 88,
      projectName: "AI Productivity Platform",
      reviewerComments: "Great efficiency gains achieved."
    },
    {
      id: "2",
      devName: "John Developer",
      userStoryId: "US-002",
      jiraId: "AI-002",
      sdlcPhase: "Testing",
      useCase: "Test Creation",
      toolUsed: "ChatGPT",
      estimatedTime: 6,
      actualTime: 4,
      effortSaved: 2,
      effortSavedPercent: 33.33,
      status: "submitted",
      dateCreated: "2024-01-18",
      coverage: 92,
      accuracy: 85,
      projectName: "Customer Portal"
    },
    {
      id: "3",
      devName: "Sarah Engineer",
      userStoryId: "US-003",
      jiraId: "AI-003",
      sdlcPhase: "Design",
      useCase: "Documentation",
      toolUsed: "Claude",
      estimatedTime: 4,
      actualTime: 3.5,
      effortSaved: 0.5,
      effortSavedPercent: 12.5,
      status: "submitted",
      dateCreated: "2024-01-20",
      coverage: 78,
      accuracy: 92,
      projectName: "Mobile Application"
    }
  ]);

  const handleApprove = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: "approved" as const, reviewerComments: reviewComments }
        : task
    ));
    setSelectedTask(null);
    setReviewComments("");
  };

  const handleReject = (taskId: string) => {
    if (!reviewComments.trim()) {
      alert("Please provide comments when rejecting a task.");
      return;
    }
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: "rejected" as const, reviewerComments: reviewComments }
        : task
    ));
    setSelectedTask(null);
    setReviewComments("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle className="h-4 w-4 text-success" />;
      case "rejected": return <XCircle className="h-4 w-4 text-destructive" />;
      case "submitted": return <Clock className="h-4 w-4 text-warning" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: "bg-success/10 text-success border-success/20",
      rejected: "bg-destructive/10 text-destructive border-destructive/20",
      submitted: "bg-warning/10 text-warning border-warning/20",
      draft: "bg-muted text-muted-foreground"
    };
    return variants[status as keyof typeof variants] || variants.draft;
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.devName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.userStoryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.useCase.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.toolUsed.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.projectName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: tasks.length,
    submitted: tasks.filter(t => t.status === 'submitted').length,
    approved: tasks.filter(t => t.status === 'approved').length,
    rejected: tasks.filter(t => t.status === 'rejected').length,
    avgEffortSaved: tasks.length > 0 ? tasks.reduce((acc, task) => acc + task.effortSavedPercent, 0) / tasks.length : 0,
    totalTimeSaved: tasks.reduce((acc, task) => acc + task.effortSaved, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Team Task Review</h2>
          <p className="text-muted-foreground">Review and approve AI productivity task entries</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <BarChart3 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-warning/10 p-2 rounded-lg">
                <Clock className="h-4 w-4 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{stats.submitted}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-success/10 p-2 rounded-lg">
                <CheckCircle className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-destructive/10 p-2 rounded-lg">
                <XCircle className="h-4 w-4 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-info/10 p-2 rounded-lg">
                <TrendingUp className="h-4 w-4 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Efficiency</p>
                <p className="text-2xl font-bold">{stats.avgEffortSaved.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-success/10 p-2 rounded-lg">
                <Clock className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time Saved</p>
                <p className="text-2xl font-bold">{stats.totalTimeSaved.toFixed(1)}h</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by developer, user story, use case, tool, or project..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="submitted">Pending Review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <Card key={task.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-lg">{task.userStoryId}</h3>
                    <Badge variant="outline" className="text-xs">{task.jiraId}</Badge>
                    <Badge variant="outline" className="text-xs">{task.projectName}</Badge>
                  </div>
                  <p className="text-muted-foreground">{task.devName} • {task.useCase} • {task.toolUsed}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(task.status)}
                  <Badge className={getStatusBadge(task.status)}>
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                <div>
                  <p className="text-muted-foreground">SDLC Phase</p>
                  <p className="font-medium">{task.sdlcPhase}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Effort Saved</p>
                  <p className="font-medium text-success">{task.effortSaved.toFixed(1)}h ({task.effortSavedPercent.toFixed(1)}%)</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Coverage</p>
                  <p className="font-medium">{task.coverage}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Accuracy</p>
                  <p className="font-medium">{task.accuracy}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date Created</p>
                  <p className="font-medium">{task.dateCreated}</p>
                </div>
              </div>

              {task.reviewerComments && (
                <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Reviewer Comments:</p>
                  <p className="text-sm">{task.reviewerComments}</p>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  Developer: {task.devName}
                </span>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedTask(task)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Review
                  </Button>
                  {task.status === 'submitted' && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedTask(task);
                          setReviewComments("Approved after review.");
                        }}
                        className="text-success hover:text-success"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Quick Approve
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-semibold">No tasks found</h3>
                <p className="text-muted-foreground">Try adjusting your search terms or filters.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Task: {selectedTask?.userStoryId}</DialogTitle>
            <DialogDescription>
              Review and approve or reject this task entry by {selectedTask?.devName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTask && (
            <div className="space-y-4">
              {/* Task Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/20 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Use Case</p>
                  <p className="font-medium">{selectedTask.useCase}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tool Used</p>
                  <p className="font-medium">{selectedTask.toolUsed}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estimated Time</p>
                  <p className="font-medium">{selectedTask.estimatedTime}h</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Actual Time</p>
                  <p className="font-medium">{selectedTask.actualTime}h</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Effort Saved</p>
                  <p className="font-medium text-success">{selectedTask.effortSaved.toFixed(1)}h ({selectedTask.effortSavedPercent.toFixed(1)}%)</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Coverage/Accuracy</p>
                  <p className="font-medium">{selectedTask.coverage}% / {selectedTask.accuracy}%</p>
                </div>
              </div>

              {/* Review Comments */}
              <div>
                <Label htmlFor="comments">Review Comments</Label>
                <Textarea
                  id="comments"
                  value={reviewComments}
                  onChange={(e) => setReviewComments(e.target.value)}
                  placeholder="Add your review comments..."
                  rows={3}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setSelectedTask(null)}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={() => handleReject(selectedTask.id)}
                  disabled={!reviewComments.trim()}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button 
                  onClick={() => handleApprove(selectedTask.id)}
                  className="bg-success hover:bg-success/90"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};