import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { studentAPI } from '../../services/api';

export interface StudentProfile {
  id: number;
  studentId: string;
  user: any;
  class: any;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  address?: string;
  dateOfBirth?: string;
  admissionDate?: string;
  bloodGroup?: string;
  emergencyContact?: string;
}

export interface StudentState {
  profile: StudentProfile | null;
  assignments: any[];
  attendance: any[];
  grades: any[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentState = {
  profile: null,
  assignments: [],
  attendance: [],
  grades: [],
  loading: false,
  error: null,
};

// Async thunks
export const getStudentProfile = createAsyncThunk(
  'student/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await studentAPI.getStudentProfile();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch student profile');
    }
  }
);

export const getStudentAssignments = createAsyncThunk(
  'student/getAssignments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await studentAPI.getStudentAssignments();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignments');
    }
  }
);

export const updateStudentProfile = createAsyncThunk(
  'student/updateProfile',
  async (profileData: Partial<StudentProfile>, { rejectWithValue }) => {
    try {
      const response = await studentAPI.updateStudentProfile(profileData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

const studentSlice = createSlice({
  name: 'student',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setAssignments: (state, action: PayloadAction<any[]>) => {
      state.assignments = action.payload;
    },
    setAttendance: (state, action: PayloadAction<any[]>) => {
      state.attendance = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Student Profile
      .addCase(getStudentProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(getStudentProfile.rejected, (state, action) => {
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
      // Update Student Profile
      .addCase(updateStudentProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStudentProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateStudentProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setAssignments, setAttendance } = studentSlice.actions;
export default studentSlice.reducer;