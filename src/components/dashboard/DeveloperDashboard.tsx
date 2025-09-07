import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TaskEntryForm } from "@/components/tasks/TaskEntryForm";
import { TaskDetailsModal } from "@/components/tasks/TaskDetailsModal";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Search, Clock, CheckCircle, AlertCircle, Calendar, TrendingUp, Edit, Trash2, Eye } from "lucide-react";
import { deleteTask, getTaskById, getTasks } from "@/lib/api"; // Add getTasks import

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

interface DeveloperDashboardProps {
  userName: string;
}

export const DeveloperDashboard = ({ userName }: DeveloperDashboardProps) => {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskDetails, setShowTaskDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  /*
  // Hardcoded sample data (commented out)
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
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
      devName: "John Developer",
      employeeId: "EMP001",
      projectName: "AI Productivity Platform",
      managerId: "MGR001",
      dateEntry: "2024-01-15",
      reviewerName: "",
      useCaseDetails: "Generated REST API endpoints for user management",
      userStoryDetails: "As a developer, I need user management APIs to handle CRUD operations",
      inputsGiven: "Provided user schema and endpoint requirements",
      rePrompts: 2,
      comparison: "Compared with ChatGPT, Copilot was more context-aware",
      license: "org-approved",
      aiToolTime: 3,
      reviewTime: 1.5,
      reworkTime: 1,
      reportingEffort: 0.5,
      actualCoverage: 95,
      coverageReason: "",
      actualAccuracy: 88,
      accuracyReason: "Minor adjustments needed for error handling",
      savedCapacityUtilization: "Used saved time for additional unit testing",
      effortSavedReason: "",
      numResources: 1,
      resourceNames: "John Developer",
      updates: "• API endpoints created\n• Unit tests added\n• Documentation updated",
      achievementDetails: "Used comprehensive prompts and iterative refinement"
    },
    {
      id: "2",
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
      devName: "John Developer",
      employeeId: "EMP001",
      projectName: "Customer Portal",
      managerId: "MGR002",
      dateEntry: "2024-01-18",
      reviewerName: "",
      useCaseDetails: "Generated comprehensive test cases for login functionality",
      userStoryDetails: "As a QA engineer, I need test cases for user authentication",
      inputsGiven: "Provided login requirements and edge cases",
      rePrompts: 1,
      comparison: "",
      license: "trial",
      aiToolTime: 2.5,
      reviewTime: 1,
      reworkTime: 0.5,
      reportingEffort: 0.5,
      actualCoverage: 92,
      coverageReason: "Some edge cases were missed initially",
      actualAccuracy: 85,
      accuracyReason: "Test data required manual adjustments",
      savedCapacityUtilization: "Used saved time for exploratory testing",
      effortSavedReason: "",
      numResources: 1,
      resourceNames: "John Developer",
      updates: "• Test cases generated\n• Manual review completed\n• Test data prepared",
      achievementDetails: "Used detailed requirement analysis and systematic approach"
    },
    {
      id: "3",
      userStoryId: "US-003",
      jiraId: "AI-003",
      sdlcPhase: "Design",
      useCase: "Documentation",
      toolUsed: "Claude",
      estimatedTime: 4,
      actualTime: 0,
      effortSaved: 0,
      effortSavedPercent: 0,
      status: "draft",
      dateCreated: "2024-01-20",
      coverage: 0,
      accuracy: 0,
      devName: "John Developer",
      employeeId: "EMP001",
      projectName: "Mobile Application",
      managerId: "MGR001",
      dateEntry: "2024-01-20",
      reviewerName: "",
      useCaseDetails: "API documentation for mobile endpoints",
      userStoryDetails: "As a mobile developer, I need comprehensive API documentation",
      inputsGiven: "",
      rePrompts: 0,
      comparison: "",
      license: "free",
      aiToolTime: 0,
      reviewTime: 0,
      reworkTime: 0,
      reportingEffort: 0,
      actualCoverage: 0,
      coverageReason: "",
      actualAccuracy: 0,
      accuracyReason: "",
      savedCapacityUtilization: "",
      effortSavedReason: "",
      numResources: 1,
      resourceNames: "John Developer",
      updates: "",
      achievementDetails: ""
    }
  ]);
  */

  useEffect(() => {
    // Fetch tasks from backend API
    const fetchTasks = async () => {
      try {
        const apiTasks = await getTasks();
        if (Array.isArray(apiTasks)) {
          setTasks(apiTasks);
        } else {
          setTasks([]);
        }
      } catch (error) {
        console.error("Failed to fetch tasks:", error);
        setTasks([]);
      }
    };
    fetchTasks();
  }, []);

  const handleCreateTask = (taskData: any, isDraft: boolean) => {
    const newTask: Task = {
      id: editingTask?.id || Date.now().toString(),
      ...taskData,
      status: isDraft ? "DRAFT" : "SUBMITTED",
      createdAt: editingTask?.createdAt || new Date().toISOString().split('T')[0]
    };
    
    if (editingTask) {
      // Update existing task
      setTasks(tasks.map(task => task.id === editingTask.id ? newTask : task));
    } else {
      // Create new task
      setTasks([newTask, ...tasks]);
    }
    
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const handleEditTask = async (task: Task) => {
    // Fetch latest task data from backend before editing
    try {
      const apiTask = await getTaskById(task.id);
      setEditingTask({ 
        ...task, 
        ...(typeof apiTask === "object" && apiTask !== null ? apiTask : {}) 
      }); // Merge local and API data if needed
      setShowTaskForm(true);
    } catch (error) {
      console.error("Failed to fetch task for editing:", error);
      setEditingTask(task); // fallback to local data
      setShowTaskForm(true);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId); // Calling backend API
      setTasks(tasks.filter(task => task.id !== taskId)); // Update local state
    } catch (error) {
      console.error("Failed to delete task:", error);
      // Optionally show a toast or error message
    }
  };

  const handleViewDetails = async (task: Task) => {
    // Always fetch latest from backend
    const latestTask = await getTaskById(task.id);
    if (typeof latestTask === "object" && latestTask !== null) {
      setSelectedTask(latestTask as Task);
    } else {
      setSelectedTask(null);
    }
    setShowTaskDetails(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "APPROVED": return <CheckCircle className="h-4 w-4 text-success" />;
      case "SUBMITTED": return <Clock className="h-4 w-4 text-warning" />;
      case "REJECTED": return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "DRAFT": return <Edit className="h-4 w-4 text-muted-foreground" />;
      default: return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      APPROVED: "bg-success/10 text-success border-success/20",
      SUBMITTED: "bg-warning/10 text-warning border-warning/20",
      REJECTED: "bg-destructive/10 text-destructive border-destructive/20",
      DRAFT: "bg-muted text-muted-foreground"
    };
    return variants[status as keyof typeof variants] || variants.DRAFT;
  };

  const filteredTasks = tasks.filter(task =>
    task.userStoryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.useCase.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.toolUsed.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (showTaskForm) {
    return (
      <TaskEntryForm 
        onSave={handleCreateTask} 
        onCancel={() => {
          setShowTaskForm(false);
          setEditingTask(null);
        }}
        editingTask={editingTask}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">My Tasks</h2>
          <p className="text-muted-foreground">Track and manage your AI productivity tasks</p>
        </div>
        <Button onClick={() => setShowTaskForm(true)} className="bg-gradient-to-r from-primary to-primary-hover">
          <Plus className="h-4 w-4 mr-2" />
          Create New Task
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold">{tasks.length}</p>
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
                <p className="text-2xl font-bold">{tasks.filter(t => t.status?.toUpperCase() === 'APPROVED').length}</p>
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
                <p className="text-2xl font-bold">{tasks.filter(t => t.status?.toUpperCase() === 'SUBMITTED').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="bg-muted/50 p-2 rounded-lg">
                <Edit className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Drafts</p>
                <p className="text-2xl font-bold">{tasks.filter(t => t.status?.toUpperCase() === 'DRAFT').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search tasks by user story, use case, or tool..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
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
                  </div>
                  <p className="text-muted-foreground">{task.useCase} • {task.toolUsed}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(task.status)}
                  <Badge className={getStatusBadge(task.status)}>
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1).toLowerCase()}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">SDLC Phase</p>
                  <p className="font-medium">{task.sdlcPhase}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Effort Saved</p>
                  <p className="font-medium text-success">
                    {(task.effortSavedHrs ?? 0).toFixed(1)}h ({(task.effortSavedPercent ?? 0).toFixed(1)}%)
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Coverage</p>
                  <p className="font-medium">{task.actualCoveragePercent}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Accuracy</p>
                  <p className="font-medium">{task.actualAccuracyPercent}%</p>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">Created: {task.createdAt ? new Date(task.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : ""}</span>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleViewDetails(task)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View Details
                  </Button>
                  {task.status.toUpperCase() === 'DRAFT' && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditTask(task)}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Draft Task</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this draft task? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteTask(task.id.toString())}>
                              Delete
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        <TaskDetailsModal 
          task={selectedTask}
          isOpen={showTaskDetails}
          onClose={() => setShowTaskDetails(false)}
          taskId={selectedTask?.id !== undefined ? String(selectedTask.id) : undefined}
        />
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
                <p className="text-muted-foreground">Try adjusting your search terms or create a new task.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};