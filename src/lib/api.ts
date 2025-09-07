// src/api.js
import axios from 'axios';

const BASE_URL =  'http://localhost:4000/api/v1';

// Helper to get auth token (customize as needed)
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Error handler
const handleError = (error) => {
  if (error.response) {
    // Server responded with a status other than 2xx
    throw error.response.data;
  } else if (error.request) {
    // Request was made but no response
    throw { message: 'No response from server' };
  } else {
    // Something else happened
    throw { message: error.message };
  }
};

// Auth APIs
interface LoginResponse {
    token: string;
    user: {
        id: string | number;
        username: string;
        // Add other user fields as needed
    };
    // Add other response fields as needed
}

export const login = async (
    username: string,
    password: string
): Promise<LoginResponse> => {
    try {
        const res = await axios.post<LoginResponse>(`${BASE_URL}/auth/login`, { username, password });
        return res.data;
    } catch (error) {
        handleError(error);
    }
};

export const logout = async () => {
  try {
    const res = await axios.post(`${BASE_URL}/auth/logout`, {}, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

// Project APIs
interface GetProjectsResponse {
  data: any[];
  [key: string]: any;
}

export const getProjects = async (): Promise<any[]> => {
  try {
    const res = await axios.get<GetProjectsResponse>(`${BASE_URL}/projects`, {
      headers: getAuthHeader(),
    });
    // Only return the array of projects
    const data = res.data as GetProjectsResponse;
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    handleError(error);
    return [];
  }
};

// Manager APIs
interface GetManagersResponse {
  data: any[];
  [key: string]: any;
}

export const getManagers = async (): Promise<any[]> => {
  try {
    const res = await axios.get<GetManagersResponse>(`${BASE_URL}/managers`, {
      headers: getAuthHeader(),
    });
    // Only return the array of managers
    return Array.isArray(res.data?.data) ? res.data.data : [];
  } catch (error) {
    handleError(error);
    return [];
  }
};

// Task APIs
interface CreateTaskData {
    devName: string;
    employeeId: string;
    projectId: number;
    pmId: number;
    status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";
    reviewerName?: string;
    userStoryId?: string;
    jiraId?: string;
    sdlcPhase?: string;
    useCase?: string;
    useCaseDetails?: string;
    userStoryDetails?: string;
    toolUsed?: string;
    inputsGiven?: string;
    numRePrompts?: number;
    comparisonWithOther?: string;
    licenseType?: string;
    estimatedTimeHrs: number;
    timeUsingToolHrs?: number;
    timeReviewingHrs?: number;
    timeReworkHrs?: number;
    reportingHrs?: number;
    ts_actualCoveragePercent?: number;
    ts_accuracyPercent?: number;
    ts_effortSavedHrs?: number;
    ts_effortSavedPercent?: number;
    ts_remarks?: string;
    actualCoveragePercent?: number;
    reasonNotMeetingCoverage?: string;
    actualAccuracyPercent?: number;
    reasonNotMeetingAccuracy?: string;
    utilizationOfSavedCapacity?: string;
    reasonNotMeetingEffortSaved?: string;
    numOfResources?: number;
    resourceNames?: string;
    updates?: string;
    stepsToAchieve100?: string;
}

interface CreateTaskResponse {
    // Define expected response fields if known, otherwise use any
    [key: string]: any;
}

export const createTask = async (
    taskData: CreateTaskData
): Promise<CreateTaskResponse> => {
    // See below for expected fields in taskData
    try {
        const res = await axios.post<CreateTaskResponse>(`${BASE_URL}/tasks`, taskData, { headers: getAuthHeader() });
        return res.data;
    } catch (error) {
        handleError(error);
    }
};

export const updateTask = async (taskId, updateData) => {
  try {
    const res = await axios.put(`${BASE_URL}/tasks/${taskId}`, updateData, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

export const deleteTask = async (taskId) => {
  try {
    const res = await axios.delete(`${BASE_URL}/tasks/${taskId}`, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

export const getTasks = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/tasks`, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

export const getTaskById = async (taskId) => {
  try {
    const res = await axios.get(`${BASE_URL}/tasks/${taskId}`, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

export const reviewTask = async (taskId, reviewData) => {
  // reviewData: { action, reviewerName, comment }
  try {
    const res = await axios.post(`${BASE_URL}/tasks/${taskId}/review`, reviewData, { headers: getAuthHeader() });
    return res.data;
  } catch (error) {
    handleError(error);
  }
};

// --- Expected Fields for Task APIs ---
// createTask & updateTask data example:
/*
{
  devName: string,
  employeeId: string,
  projectId: number,
  pmId: number,
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED",
  reviewerName?: string,
  userStoryId?: string,
  jiraId?: string,
  sdlcPhase?: string,
  useCase?: string,
  useCaseDetails?: string,
  userStoryDetails?: string,
  toolUsed?: string,
  inputsGiven?: string,
  numRePrompts?: number,
  comparisonWithOther?: string,
  licenseType?: string,
  estimatedTimeHrs: number,
  timeUsingToolHrs?: number,
  timeReviewingHrs?: number,
  timeReworkHrs?: number,
  reportingHrs?: number,
  ts_actualCoveragePercent?: number,
  ts_accuracyPercent?: number,
  ts_effortSavedHrs?: number,
  ts_effortSavedPercent?: number,
  ts_remarks?: string,
  actualCoveragePercent?: number,
  reasonNotMeetingCoverage?: string,
  actualAccuracyPercent?: number,
  reasonNotMeetingAccuracy?: string,
  utilizationOfSavedCapacity?: string,
  reasonNotMeetingEffortSaved?: string,
  numOfResources?: number,
  resourceNames?: string,
  updates?: string,
  stepsToAchieve100?: string
}
*/

// reviewTask data example:
/*
{
  action: string, // e.g. "approved", "rejected"
  reviewerName: string,
  comment?: string
}
*/