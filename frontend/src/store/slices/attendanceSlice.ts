import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { attendanceAPI } from '../../services/api';

export interface AttendanceRecord {
  id: number;
  student: any;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
  remarks?: string;
  markedBy?: any;
  createdAt: string;
}

export interface AttendanceState {
  records: AttendanceRecord[];
  classAttendance: any[];
  studentStats: any;
  loading: boolean;
  error: string | null;
}

const initialState: AttendanceState = {
  records: [],
  classAttendance: [],
  studentStats: null,
  loading: false,
  error: null,
};

// Async thunks
export const getStudentAttendance = createAsyncThunk(
  'attendance/getStudentAttendance',
  async ({ studentId, startDate, endDate }: { studentId: number; startDate?: string; endDate?: string }, { rejectWithValue }) => {
    try {
      const response = await attendanceAPI.getAttendanceByStudent(studentId, startDate, endDate);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
    }
  }
);

export const getClassAttendance = createAsyncThunk(
  'attendance/getClassAttendance',
  async ({ classId, date }: { classId: number; date?: string }, { rejectWithValue }) => {
    try {
      const response = await attendanceAPI.getAttendanceByClass(classId, date);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch class attendance');
    }
  }
);

export const markAttendance = createAsyncThunk(
  'attendance/markAttendance',
  async (attendanceData: {
    studentId: number;
    date: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
    remarks?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await attendanceAPI.markAttendance(attendanceData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark attendance');
    }
  }
);

export const bulkMarkAttendance = createAsyncThunk(
  'attendance/bulkMarkAttendance',
  async (attendanceList: any[], { rejectWithValue }) => {
    try {
      const response = await attendanceAPI.bulkMarkAttendance(attendanceList);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark bulk attendance');
    }
  }
);

export const getAttendanceStats = createAsyncThunk(
  'attendance/getStats',
  async ({ studentId, startDate, endDate }: { studentId: number; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await attendanceAPI.getAttendanceStats(studentId, startDate, endDate);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance stats');
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setRecords: (state, action: PayloadAction<AttendanceRecord[]>) => {
      state.records = action.payload;
    },
    setClassAttendance: (state, action: PayloadAction<any[]>) => {
      state.classAttendance = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Student Attendance
      .addCase(getStudentAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(getStudentAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Class Attendance
      .addCase(getClassAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getClassAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.classAttendance = action.payload;
      })
      .addCase(getClassAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Mark Attendance
      .addCase(markAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.loading = false;
        // Add or update the attendance record
        const existingIndex = state.records.findIndex(r => 
          r.student.id === action.payload.student.id && 
          r.date === action.payload.date
        );
        if (existingIndex >= 0) {
          state.records[existingIndex] = action.payload;
        } else {
          state.records.push(action.payload);
        }
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Bulk Mark Attendance
      .addCase(bulkMarkAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkMarkAttendance.fulfilled, (state, action) => {
        state.loading = false;
        // Update class attendance with bulk marked data
        state.classAttendance = action.payload;
      })
      .addCase(bulkMarkAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Attendance Stats
      .addCase(getAttendanceStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAttendanceStats.fulfilled, (state, action) => {
        state.loading = false;
        state.studentStats = action.payload;
      })
      .addCase(getAttendanceStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setRecords, setClassAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;