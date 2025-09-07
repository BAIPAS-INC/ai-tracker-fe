/**
 * Utility to validate task form data on the frontend.
 * Returns an array of error messages.
 */
export function validateTaskForm(formData: any, isDraft: boolean = false): string[] {
  const errors: string[] = [];

  // Identity & Context
  if (!formData.devName || formData.devName.length > 200) errors.push("Developer Name is required.");
  if (!formData.employeeId || formData.employeeId.length > 100) errors.push("Employee ID is required.");
  if (!formData.projectId) errors.push("Project is required.");
  if (!formData.pmId) errors.push("Manager is required.");

  // Work Item & Use Case
  if (!formData.userStoryId || formData.userStoryId.length > 200) errors.push("User Story ID is required.");
  if (!formData.jiraId || formData.jiraId.length > 200) errors.push("JIRA ID is required.");
  if (!formData.sdlcPhase) errors.push("SDLC Phase is required.");
  if (!formData.useCase) errors.push("Use Case is required.");
  if (!formData.useCaseDetails) errors.push("Use Case Details are required.");
  if (!formData.userStoryDetails) errors.push("User Story Details are required.");

  // Time & Effort
// Check if any related time fields (apart from estimatedTimeHrs) are entered (>0)
const hasAnyTimeField =
    (formData.timeUsingToolHrs !== undefined && formData.timeUsingToolHrs > 0) ||
    (formData.timeReviewingHrs !== undefined && formData.timeReviewingHrs > 0) ||
    (formData.timeReworkHrs !== undefined && formData.timeReworkHrs > 0) ||
    (formData.reportingHrs !== undefined && formData.reportingHrs > 0);

if (!formData.estimatedTimeHrs || isNaN(formData.estimatedTimeHrs) || formData.estimatedTimeHrs <= 0)
    errors.push("Estimated Time (hours) must be greater than 0.");

if (formData.timeUsingToolHrs !== undefined && formData.timeUsingToolHrs < 0)
    errors.push("Time Spent on AI Tool cannot be negative.");
if (formData.timeReviewingHrs !== undefined && formData.timeReviewingHrs < 0)
    errors.push("Time Spent on Review cannot be negative.");
if (formData.timeReworkHrs !== undefined && formData.timeReworkHrs < 0)
    errors.push("Time Spent on Rework cannot be negative.");
if (formData.reportingHrs !== undefined && formData.reportingHrs < 0)
    errors.push("Reporting Effort cannot be negative.");

// If any related time field is entered (>0), make all other related fields mandatory
if (hasAnyTimeField) {
    if (formData.timeUsingToolHrs === undefined || formData.timeUsingToolHrs <= 0)
        errors.push("Time Spent on AI Tool is required and must be greater than 0.");
    if (formData.timeReviewingHrs === undefined || formData.timeReviewingHrs <= 0)
        errors.push("Time Spent on Review is required and must be greater than 0.");
    if (formData.timeReworkHrs === undefined || formData.timeReworkHrs <= 0)
        errors.push("Time Spent on Rework is required and must be greater than 0.");
    if (formData.reportingHrs === undefined || formData.reportingHrs <= 0)
        errors.push("Reporting Effort is required and must be greater than 0.");
}

// Quality & Outcomes
if (formData.actualCoveragePercent !== undefined && (formData.actualCoveragePercent < 0 || formData.actualCoveragePercent > 100))
    errors.push("Actual Coverage (%) must be between 0 and 100.");
if (formData.actualAccuracyPercent !== undefined && (formData.actualAccuracyPercent < 0 || formData.actualAccuracyPercent > 100))
    errors.push("Actual Accuracy (%) must be between 0 and 100.");

// If any timing details are present, these fields are also mandatory
if (hasAnyTimeField) {
    if (formData.actualCoveragePercent === undefined || formData.actualCoveragePercent === null)
        errors.push("Actual Coverage (%) is required when timing details are provided.");
    if (formData.actualAccuracyPercent === undefined || formData.actualAccuracyPercent === null)
        errors.push("Actual Accuracy (%) is required when timing details are provided.");
}

// Team & Updates
if (!formData.numOfResources || isNaN(formData.numOfResources) || formData.numOfResources < 1)
    errors.push("Number of Resources must be at least 1.");

  return errors;
}