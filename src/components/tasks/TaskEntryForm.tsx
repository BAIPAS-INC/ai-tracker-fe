import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, FileText, Clock, Target, Users, BarChart3, Settings } from "lucide-react";
import { createTask, updateTask, getProjects, getManagers } from "@/lib/api";
import { mapFrontendToApiTask } from "@/lib/taskMapper";
import { validateTaskForm } from "@/lib/validateTaskForm";
import { toast } from "@/components/ui/use-toast";

interface TaskEntryFormProps {
  onSave: (taskData: any, isDraft: boolean) => void;
  onCancel: () => void;
  editingTask?: any;
}

export const TaskEntryForm = ({ onSave, onCancel, editingTask }: TaskEntryFormProps) => {
  const [currentTab, setCurrentTab] = useState("identity");
  const [formData, setFormData] = useState({
    // A. Identity & Context
    devName: editingTask?.devName || "",
    employeeId: editingTask?.employeeId || "",
    projectId: editingTask?.projectId || "",
    pmId: editingTask?.pmId || "",
    dateOfEntry: editingTask?.dateOfEntry || new Date().toISOString().split('T')[0],
    reviewerName: editingTask?.reviewerName || "",

    // B. Work Item & Use Case
    userStoryId: editingTask?.userStoryId || "",
    jiraId: editingTask?.jiraId || "",
    sdlcPhase: editingTask?.sdlcPhase || "",
    useCase: editingTask?.useCase || "",
    useCaseDetails: editingTask?.useCaseDetails || "",
    userStoryDetails: editingTask?.userStoryDetails || "",

    // C. AI Interaction
    toolUsed: editingTask?.toolUsed || "",
    inputsGiven: editingTask?.inputsGiven || "",
    numRePrompts: editingTask?.numRePrompts || 0,
    comparisonWithOther: editingTask?.comparisonWithOther || "",
    licenseType: editingTask?.licenseType || "",

    // D. Time & Effort
    estimatedTimeHrs: editingTask?.estimatedTimeHrs || 0,
    timeUsingToolHrs: editingTask?.timeUsingToolHrs || 0,
    timeReviewingHrs: editingTask?.timeReviewingHrs || 0,
    timeReworkHrs: editingTask?.timeReworkHrs || 0,
    reportingHrs: editingTask?.reportingHrs || 0,

    // E. Quality & Outcomes
    actualCoveragePercent: editingTask?.actualCoveragePercent || 0,
    reasonNotMeetingCoverage: editingTask?.reasonNotMeetingCoverage || "",
    actualAccuracyPercent: editingTask?.actualAccuracyPercent || 0,
    reasonNotMeetingAccuracy: editingTask?.reasonNotMeetingAccuracy || "",
    utilizationOfSavedCapacity: editingTask?.utilizationOfSavedCapacity || "",
    reasonNotMeetingEffortSaved: editingTask?.reasonNotMeetingEffortSaved || "",

    // F. Team & Updates
    numOfResources: editingTask?.numOfResources || 1,
    resourceNames: editingTask?.resourceNames || "",
    updates: editingTask?.updates || "",
    createdAt: editingTask?.createdAt || new Date().toISOString(),
    stepsToAchieve100: editingTask?.stepsToAchieve100 || ""
  });
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [managers, setManagers] = useState<{ id: string; name: string }[]>([]);

  // Auto-calculated fields
  const actualTimeSpent = formData.timeUsingToolHrs + formData.timeReviewingHrs + formData.timeReworkHrs + formData.reportingHrs;
  const effortSaved = actualTimeSpent === 0 ? 0 : Math.max(0, formData.estimatedTimeHrs - actualTimeSpent);
  const effortSavedPercentage = formData.estimatedTimeHrs > 0 ? (effortSaved / formData.estimatedTimeHrs) * 100 : 0;

  useEffect(() => {
    // Load projects from localStorage or API
    const loadProjects = async () => {
      const cached = localStorage.getItem("projects");
      if (cached) {
        setProjects(JSON.parse(cached));
      } else {
        try {
          const apiProjects = await getProjects();
          if (Array.isArray(apiProjects)) {
            setProjects(apiProjects);
            localStorage.setItem("projects", JSON.stringify(apiProjects));
          }
        } catch (error) {
          console.error("Failed to fetch projects:", error);
        }
      }
    };

    // Load managers from localStorage or API
    const loadManagers = async () => {
      const cached = localStorage.getItem("managers");
      if (cached) {
        setManagers(JSON.parse(cached));
      } else {
        try {
          const apiManagers = await getManagers();
          if (Array.isArray(apiManagers)) {
            setManagers(apiManagers);
            localStorage.setItem("managers", JSON.stringify(apiManagers));
          }
        } catch (error) {
          console.error("Failed to fetch managers:", error);
        }
      }
    };

    loadProjects();
    loadManagers();
  }, []);

  useEffect(() => {
    // Load projects and managers as before...
    // After loading, set selected values if editingTask exists
    if (editingTask) {
      // For project, set by projectId or projectId as per your mapping
      if (projects.length > 0 && editingTask.projectId) {
        const project = projects.find(p => p.id === editingTask.projectId);
        if (project) {
          setFormData(prev => ({
            ...prev,
            projectId: project.id, // or project.name if your Select uses name
          }));
        }
      }
      // For manager, set by pmId or pmId as per your mapping
      if (managers.length > 0 && editingTask.pmId) {
        const manager = managers.find(m => m.id === editingTask.pmId);
        if (manager) {
          setFormData(prev => ({
            ...prev,
            pmId: manager.id, // or manager.name if your Select uses name
          }));
        }
      }
    }
  }, [projects, managers, editingTask]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveAsDraft = async () => {
    console.log("Saving as draft with formData:", formData);
    const errors = validateTaskForm(formData, true);
    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: (
          <ul className="list-disc pl-5 space-y-1">
            {errors.map((err, idx) => <li key={idx}>{err}</li>)}
          </ul>
        ),
        variant: "destructive",
        duration: 7000,
      });
      return;
    }

    const frontendTaskData = {
      ...formData,
      actualTimeSpentHrs: actualTimeSpent,
      effortSavedHrs: effortSaved,
      effortSavedPercent: effortSavedPercentage,
      status: "DRAFT" as "DRAFT"
    };

    const { createdAt, dateOfEntry, actualTimeSpentHrs, effortSavedHrs, effortSavedPercent, ...actualApiData } = frontendTaskData;
    const apiTaskData = { ...actualApiData };

    if (editingTask?.id) {
      await updateTask(editingTask.id, apiTaskData);
    } else {
      await createTask(apiTaskData);
    }
    onSave(frontendTaskData, true);
  };

  const handleSubmit = async () => {
    const errors = validateTaskForm(formData, false);
    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: (
          <ul className="list-disc pl-5 space-y-1">
            {errors.map((err, idx) => <li key={idx}>{err}</li>)}
          </ul>
        ),
        variant: "destructive",
        duration: 7000,
      });
      return;
    }
    // Print formData for debugging
    console.log("Submitting formData:", formData);

    const { createdAt, dateOfEntry, ...actualApiData } = formData;
    const apiTaskData = { ...actualApiData, status: "SUBMITTED" as "SUBMITTED" };

    if (editingTask?.id) {
      await updateTask(editingTask.id, apiTaskData);
    } else {
      await createTask(apiTaskData);
    }
    onSave(formData, false);
  };

  const handleContinue = () => {
    const sectionOrder = ["identity", "workItem", "aiInteraction", "timeEffort", "quality", "team"];
    const currentIndex = sectionOrder.indexOf(currentTab);
    if (currentIndex < sectionOrder.length - 1) {
      setCurrentTab(sectionOrder[currentIndex + 1]);
    }
  };

  const sections = [
    { id: "identity", label: "Identity & Context", icon: FileText },
    { id: "workItem", label: "Work Item & Use Case", icon: Target },
    { id: "aiInteraction", label: "AI Interaction", icon: Settings },
    { id: "timeEffort", label: "Time & Effort", icon: Clock },
    { id: "quality", label: "Quality & Outcomes", icon: BarChart3 },
    { id: "team", label: "Team & Updates", icon: Users }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" onClick={onCancel} size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Tasks
        </Button>
        <div>
          <h2 className="text-3xl font-bold">{editingTask ? "Edit Task Entry" : "Create New Task Entry"}</h2>
          <p className="text-muted-foreground">Fill out all sections to track your AI productivity</p>
        </div>
      </div>

      {/* Auto-calculated Summary */}
      <Card className="bg-gradient-to-r from-primary/5 to-info/5 border-primary/20">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <p className="text-muted-foreground">Estimated Time</p>
              <p className="text-xl font-bold text-primary">{formData.estimatedTimeHrs}h</p>
            </div>
            <div className="text-center">
              <p className="text-muted-foreground">Actual Time</p>
              <p className="text-xl font-bold">{actualTimeSpent.toFixed(1)}h</p>
            </div>
            <div className="text-center">
              <p className="text-muted-foreground">Effort Saved</p>
              <p className="text-xl font-bold text-success">{effortSaved.toFixed(1)}h</p>
            </div>
            <div className="text-center">
              <p className="text-muted-foreground">Efficiency Gain</p>
              <p className="text-xl font-bold text-success">{effortSavedPercentage.toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          {sections.map((section) => (
            <TabsTrigger key={section.id} value={section.id} className="flex items-center space-x-1 text-xs">
              <section.icon className="h-3 w-3" />
              <span className="hidden sm:inline">{section.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* A. Identity & Context */}
        <TabsContent value="identity">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Identity & Context</span>
              </CardTitle>
              <CardDescription>Basic information about the task and context</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Developer Name</Label>
                  <Input 
                    value={formData.devName} 
                    onChange={(e) => handleInputChange('devName', e.target.value)}
                    placeholder="Enter developer name"
                  />
                </div>
                <div>
                  <Label>Employee ID</Label>
                  <Input 
                    value={formData.employeeId} 
                    onChange={(e) => handleInputChange('employeeId', e.target.value)}
                    placeholder="Enter employee ID"
                  />
                </div>
                <div>
                  <Label>Project Name</Label>
                  <Select
                    value={formData.projectId}
                    onValueChange={(value) => handleInputChange('projectId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.length > 0 ? (
                        projects.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="123456">No Project Found</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Manager</Label>
                  <Select
                    value={formData.pmId}
                    onValueChange={(value) => handleInputChange('pmId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {managers.length > 0 ? (
                        managers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="123456">No Manager Found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date of Entry</Label>
                  <Input 
                    type="date" 
                    value={formData.dateOfEntry} 
                    onChange={(e) => handleInputChange('dateOfEntry', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Reviewer Name (Optional)</Label>
                  <Input 
                    value={formData.reviewerName} 
                    onChange={(e) => handleInputChange('reviewerName', e.target.value)}
                    placeholder="Enter reviewer name"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* B. Work Item & Use Case */}
        <TabsContent value="workItem">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Work Item & Use Case</span>
              </CardTitle>
              <CardDescription>Details about the specific work item and AI use case</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>User Story ID</Label>
                  <Input 
                    value={formData.userStoryId} 
                    onChange={(e) => handleInputChange('userStoryId', e.target.value)}
                    placeholder="e.g., US-001"
                  />
                </div>
                <div>
                  <Label>JIRA ID</Label>
                  <Input 
                    value={formData.jiraId} 
                    onChange={(e) => handleInputChange('jiraId', e.target.value)}
                    placeholder="e.g., AI-001"
                  />
                </div>
                <div>
                  <Label>SDLC Phase</Label>
                  <Select value={formData.sdlcPhase} onValueChange={(value) => handleInputChange('sdlcPhase', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select phase" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discovery">Discovery</SelectItem>
                      <SelectItem value="design">Design</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="testing">Testing</SelectItem>
                      <SelectItem value="uat">UAT</SelectItem>
                      <SelectItem value="production">Production</SelectItem>
                      <SelectItem value="operations">Operations</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Use Case</Label>
                  <Select value={formData.useCase} onValueChange={(value) => handleInputChange('useCase', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select use case" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="code-generation">Code Generation</SelectItem>
                      <SelectItem value="test-creation">Test Creation</SelectItem>
                      <SelectItem value="documentation">Documentation</SelectItem>
                      <SelectItem value="code-review">Code Review</SelectItem>
                      <SelectItem value="debugging">Debugging</SelectItem>
                      <SelectItem value="refactoring">Refactoring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Use Case Details</Label>
                <Textarea 
                  value={formData.useCaseDetails} 
                  onChange={(e) => handleInputChange('useCaseDetails', e.target.value)}
                  placeholder="Describe the specific use case..."
                  rows={3}
                />
              </div>
              <div>
                <Label>User Story Details</Label>
                <Textarea 
                  value={formData.userStoryDetails} 
                  onChange={(e) => handleInputChange('userStoryDetails', e.target.value)}
                  placeholder="Acceptance criteria and scope..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* C. AI Interaction */}
        <TabsContent value="aiInteraction">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>AI Interaction</span>
              </CardTitle>
              <CardDescription>Details about AI tool usage and interaction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Tool Used</Label>
                  <Select value={formData.toolUsed} onValueChange={(value) => handleInputChange('toolUsed', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select AI tool" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="github-copilot">GitHub Copilot</SelectItem>
                      <SelectItem value="chatgpt">ChatGPT</SelectItem>
                      <SelectItem value="claude">Claude</SelectItem>
                      <SelectItem value="gemini">Gemini</SelectItem>
                      <SelectItem value="tabnine">Tabnine</SelectItem>
                      <SelectItem value="codewhisperer">CodeWhisperer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Number of Re-prompts</Label>
                  <Input 
                    type="number" 
                    min="0"
                    value={formData.numRePrompts} 
                    onChange={(e) => handleInputChange('numRePrompts', parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>licenseType Type</Label>
                  <Select value={formData.licenseType} onValueChange={(value) => handleInputChange('licenseType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select licenseType" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="org-approved">Organization Approved</SelectItem>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="na">N/A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Inputs Given</Label>
                <Textarea 
                  value={formData.inputsGiven} 
                  onChange={(e) => handleInputChange('inputsGiven', e.target.value)}
                  placeholder="Describe the prompts and inputs provided to the AI tool..."
                  rows={4}
                />
              </div>
              <div>
                <Label>Comparison with Other GenAI Tools (Optional)</Label>
                <Textarea 
                  value={formData.comparisonWithOther} 
                  onChange={(e) => handleInputChange('comparisonWithOther', e.target.value)}
                  placeholder="Compare with other AI tools if applicable..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* D. Time & Effort */}
        <TabsContent value="timeEffort">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Time & Effort</span>
              </CardTitle>
              <CardDescription>Time tracking with auto-calculations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Estimated Time (hours) *</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    min="0.1"
                    value={formData.estimatedTimeHrs} 
                    onChange={(e) => handleInputChange('estimatedTimeHrs', parseFloat(e.target.value) || 0)}
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <Label>Time Spent on AI Tool (hours)</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    min="0"
                    value={formData.timeUsingToolHrs} 
                    onChange={(e) => handleInputChange('timeUsingToolHrs', parseFloat(e.target.value) || 0)}
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <Label>Time Spent on Review (hours)</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    min="0"
                    value={formData.timeReviewingHrs} 
                    onChange={(e) => handleInputChange('timeReviewingHrs', parseFloat(e.target.value) || 0)}
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <Label>Time Spent on Rework (hours)</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    min="0"
                    value={formData.timeReworkHrs} 
                    onChange={(e) => handleInputChange('timeReworkHrs', parseFloat(e.target.value) || 0)}
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <Label>Reporting Effort (hours)</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    min="0"
                    value={formData.reportingHrs} 
                    onChange={(e) => handleInputChange('reportingHrs', parseFloat(e.target.value) || 0)}
                    placeholder="0.0"
                  />
                </div>
              </div>
              
              {/* Auto-calculated fields display */}
              <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                <h4 className="font-semibold text-sm">Auto-calculated:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Actual Time Spent</p>
                    <p className="font-medium">{actualTimeSpent.toFixed(2)} hours</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Effort Saved</p>
                    <p className="font-medium text-success">{effortSaved.toFixed(2)} hours</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Effort Saved %</p>
                    <p className="font-medium text-success">{effortSavedPercentage.toFixed(2)}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* E. Quality & Outcomes */}
        <TabsContent value="quality">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Quality & Outcomes</span>
              </CardTitle>
              <CardDescription>Quality metrics and outcome assessment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Actual Coverage (%)</Label>
                  <Input 
                    type="number" 
                    min="0"
                    max="100"
                    value={formData.actualCoveragePercent} 
                    onChange={(e) => handleInputChange('actualCoveragePercent', parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Actual Accuracy (%)</Label>
                  <Input 
                    type="number" 
                    min="0"
                    max="100"
                    value={formData.actualAccuracyPercent} 
                    onChange={(e) => handleInputChange('actualAccuracyPercent', parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <Label>Reason for Not Meeting Expected Coverage (if applicable)</Label>
                <Textarea 
                  value={formData.reasonNotMeetingCoverage} 
                  onChange={(e) => handleInputChange('reasonNotMeetingCoverage', e.target.value)}
                  placeholder="Leave blank if coverage expectations were met..."
                  rows={2}
                />
              </div>
              <div>
                <Label>Reason for Not Meeting Expected Accuracy (if applicable)</Label>
                <Textarea 
                  value={formData.reasonNotMeetingAccuracy} 
                  onChange={(e) => handleInputChange('reasonNotMeetingAccuracy', e.target.value)}
                  placeholder="Leave blank if accuracy expectations were met..."
                  rows={2}
                />
              </div>
              <div>
                <Label>Utilization of Saved Capacity</Label>
                <Textarea 
                  value={formData.utilizationOfSavedCapacity} 
                  onChange={(e) => handleInputChange('utilizationOfSavedCapacity', e.target.value)}
                  placeholder="How was the time saved utilized?"
                  rows={3}
                />
              </div>
              <div>
                <Label>Reason for Not Meeting Expected Effort Saved % (if applicable)</Label>
                <Textarea 
                  value={formData.reasonNotMeetingEffortSaved} 
                  onChange={(e) => handleInputChange('reasonNotMeetingEffortSaved', e.target.value)}
                  placeholder="Leave blank if effort savings met expectations..."
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* F. Team & Updates */}
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Team & Updates</span>
              </CardTitle>
              <CardDescription>Team information and project updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Number of Resources</Label>
                  <Input 
                    type="number" 
                    min="1"
                    value={formData.numOfResources} 
                    onChange={(e) => handleInputChange('numOfResources', parseInt(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <Label>Resource Names</Label>
                  <Input 
                    value={formData.resourceNames} 
                    onChange={(e) => handleInputChange('resourceNames', e.target.value)}
                    placeholder="Comma-separated names"
                  />
                </div>
              </div>
              <div>
                <Label>Updates</Label>
                <Textarea 
                  value={formData.updates} 
                  onChange={(e) => handleInputChange('updates', e.target.value)}
                  placeholder="Bulleted updates and progress notes..."
                  rows={4}
                />
              </div>
              <div>
                <Label>How 100% Coverage & Accuracy Was Achieved</Label>
                <Textarea 
                  value={formData.stepsToAchieve100} 
                  onChange={(e) => handleInputChange('stepsToAchieve100', e.target.value)}
                  placeholder="Describe methods and approaches used..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button variant="outline" onClick={handleSaveAsDraft}>
          <Save className="h-4 w-4 mr-2" />
          Save as Draft
        </Button>
        
        <div className="flex space-x-4">
          {currentTab !== "team" && (
            <Button onClick={handleContinue} variant="outline">
              Continue
            </Button>
          )}
          {currentTab === "team" && (
            <Button onClick={handleSubmit} className="bg-gradient-to-r from-primary to-primary-hover">
              Submit Task Entry
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};