import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { teacherAPI } from '../../services/api';

export interface TeacherProfile {
  id: number;
  employeeId: string;
  user: any;
  subjects: string[];
  qualification?: string;
  experience?: number;
  salary?: number;
  joiningDate?: string;
  department?: string;
  isClassTeacher: boolean;
}

export interface TeacherState {
  profile: TeacherProfile | null;
  classes: any[];
  assignments: any[];
  students: any[];
  loading: boolean;
  error: string | null;
}

const initialState: TeacherState = {
  profile: null,
  classes: [],
  assignments: [],
  students: [],
  loading: false,
  error: null,
};

// Async thunks
export const getTeacherProfile = createAsyncThunk(
  'teacher/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await teacherAPI.getTeacherProfile();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch teacher profile');
    }
  }
);

export const getTeacherClasses = createAsyncThunk(
  'teacher/getClasses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await teacherAPI.getTeacherClasses();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch classes');
    }
  }
);

export const getTeacherAssignments = createAsyncThunk(
  'teacher/getAssignments',
  async (teacherId: number, { rejectWithValue }) => {
    try {
      const response = await teacherAPI.getTeacherAssignments(teacherId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignments');
    }
  }
);

export const updateTeacherProfile = createAsyncThunk(
  'teacher/updateProfile',
  async (profileData: Partial<TeacherProfile>, { rejectWithValue }) => {
    try {
      const response = await teacherAPI.updateTeacherProfile(profileData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

const teacherSlice = createSlice({
  name: 'teacher',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setClasses: (state, action: PayloadAction<any[]>) => {
      state.classes = action.payload;
    },
    setAssignments: (state, action: PayloadAction<any[]>) => {
      state.assignments = action.payload;
    },
    setStudents: (state, action: PayloadAction<any[]>) => {
      state.students = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Teacher Profile
      .addCase(getTeacherProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(getTeacherProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Teacher Classes
      .addCase(getTeacherClasses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherClasses.fulfilled, (state, action) => {
        state.loading = false;
        state.classes = action.payload;
      })
      .addCase(getTeacherClasses.rejected, (state, action) => {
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
      // Update Teacher Profile
      .addCase(updateTeacherProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTeacherProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateTeacherProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setClasses, setAssignments, setStudents } = teacherSlice.actions;
export default teacherSlice.reducer;