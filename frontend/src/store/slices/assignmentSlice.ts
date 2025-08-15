import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { assignmentAPI } from '../../services/api';

export interface Assignment {
  id: number;
  title: string;
  description: string;
  subject: string;
  dueDate: string;
  totalMarks: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  attachmentUrl?: string;
  teacher: any;
  class: any;
  submissions?: AssignmentSubmission[];
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentSubmission {
  id: number;
  assignment: Assignment;
  student: any;
  content?: string;
  attachmentUrl?: string;
  submittedAt?: string;
  marksObtained?: number;
  feedback?: string;
  status: 'SUBMITTED' | 'GRADED' | 'RETURNED';
  gradedBy?: any;
  gradedAt?: string;
}

export interface AssignmentState {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  currentAssignment: Assignment | null;
  loading: boolean;
  error: string | null;
}

const initialState: AssignmentState = {
  assignments: [],
  submissions: [],
  currentAssignment: null,
  loading: false,
  error: null,
};

// Async thunks
export const getAllAssignments = createAsyncThunk(
  'assignment/getAllAssignments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.getAllAssignments();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignments');
    }
  }
);

export const getStudentAssignments = createAsyncThunk(
  'assignment/getStudentAssignments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.getStudentAssignments();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch student assignments');
    }
  }
);

export const getTeacherAssignments = createAsyncThunk(
  'assignment/getTeacherAssignments',
  async (teacherId: number, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.getAssignmentsByTeacher(teacherId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch teacher assignments');
    }
  }
);

export const createAssignment = createAsyncThunk(
  'assignment/createAssignment',
  async (assignmentData: any, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.createAssignment(assignmentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create assignment');
    }
  }
);

export const updateAssignment = createAsyncThunk(
  'assignment/updateAssignment',
  async ({ id, assignmentData }: { id: number; assignmentData: any }, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.updateAssignment(id, assignmentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update assignment');
    }
  }
);

export const submitAssignment = createAsyncThunk(
  'assignment/submitAssignment',
  async ({ assignmentId, submissionData }: { assignmentId: number; submissionData: any }, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.submitAssignment(assignmentId, submissionData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit assignment');
    }
  }
);

export const gradeSubmission = createAsyncThunk(
  'assignment/gradeSubmission',
  async ({ submissionId, gradeData }: { submissionId: number; gradeData: any }, { rejectWithValue }) => {
    try {
      const response = await assignmentAPI.gradeSubmission(submissionId, gradeData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to grade submission');
    }
  }
);

export const deleteAssignment = createAsyncThunk(
  'assignment/deleteAssignment',
  async (id: number, { rejectWithValue }) => {
    try {
      await assignmentAPI.deleteAssignment(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete assignment');
    }
  }
);

const assignmentSlice = createSlice({
  name: 'assignment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentAssignment: (state, action: PayloadAction<Assignment | null>) => {
      state.currentAssignment = action.payload;
    },
    setAssignments: (state, action: PayloadAction<Assignment[]>) => {
      state.assignments = action.payload;
    },
    setSubmissions: (state, action: PayloadAction<AssignmentSubmission[]>) => {
      state.submissions = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get All Assignments
      .addCase(getAllAssignments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllAssignments.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments = action.payload;
      })
      .addCase(getAllAssignments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Student Assignments
      .addCase(getStudentAssignments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentAssignments.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments = action.payload;
      })
      .addCase(getStudentAssignments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Teacher Assignments
      .addCase(getTeacherAssignments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherAssignments.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments = action.payload;
      })
      .addCase(getTeacherAssignments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create Assignment
      .addCase(createAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAssignment.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments.unshift(action.payload);
      })
      .addCase(createAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update Assignment
      .addCase(updateAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAssignment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.assignments.findIndex(a => a.id === action.payload.id);
        if (index >= 0) {
          state.assignments[index] = action.payload;
        }
        if (state.currentAssignment?.id === action.payload.id) {
          state.currentAssignment = action.payload;
        }
      })
      .addCase(updateAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Submit Assignment
      .addCase(submitAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitAssignment.fulfilled, (state, action) => {
        state.loading = false;
        state.submissions.push(action.payload);
      })
      .addCase(submitAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Grade Submission
      .addCase(gradeSubmission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(gradeSubmission.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.submissions.findIndex(s => s.id === action.payload.id);
        if (index >= 0) {
          state.submissions[index] = action.payload;
        }
      })
      .addCase(gradeSubmission.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Delete Assignment
      .addCase(deleteAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAssignment.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments = state.assignments.filter(a => a.id !== action.payload);
        if (state.currentAssignment?.id === action.payload) {
          state.currentAssignment = null;
        }
      })
      .addCase(deleteAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentAssignment, setAssignments, setSubmissions } = assignmentSlice.actions;
export default assignmentSlice.reducer;