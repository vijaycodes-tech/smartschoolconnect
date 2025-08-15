import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { notificationAPI } from '../../services/api';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'IVR';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  isRead: boolean;
  recipientId: number;
  createdAt: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  type: 'GENERAL' | 'ACADEMIC' | 'SPORTS' | 'EVENT' | 'HOLIDAY' | 'EXAM' | 'FEE' | 'PARENT_MEETING';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  author: any;
  targetClass?: any;
  publishAt?: string;
  expiresAt?: string;
  isActive: boolean;
  attachmentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationState {
  notifications: Notification[];
  announcements: Announcement[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  announcements: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

// Async thunks
export const getAllNotifications = createAsyncThunk(
  'notification/getAllNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.getAllNotifications();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notifications');
    }
  }
);

export const getUnreadNotifications = createAsyncThunk(
  'notification/getUnreadNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.getUnreadNotifications();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch unread notifications');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notification/markAsRead',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.markAsRead(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark as read');
    }
  }
);

export const markAllAsRead = createAsyncThunk(
  'notification/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationAPI.markAllAsRead();
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark all as read');
    }
  }
);

export const sendNotification = createAsyncThunk(
  'notification/sendNotification',
  async (notificationData: {
    recipientIds: number[];
    title: string;
    message: string;
    type: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'IVR';
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  }, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.sendNotification(notificationData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send notification');
    }
  }
);

export const createAnnouncement = createAsyncThunk(
  'notification/createAnnouncement',
  async (announcementData: {
    title: string;
    content: string;
    type: string;
    priority: string;
    targetClassId?: number;
    publishAt?: string;
    expiresAt?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.createAnnouncement(announcementData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create announcement');
    }
  }
);

export const getAnnouncements = createAsyncThunk(
  'notification/getAnnouncements',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationAPI.getAnnouncements();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch announcements');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter(n => !n.isRead).length;
    },
    setAnnouncements: (state, action: PayloadAction<Announcement[]>) => {
      state.announcements = action.payload;
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.isRead) {
        state.unreadCount++;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Get All Notifications
      .addCase(getAllNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
        state.unreadCount = action.payload.filter((n: Notification) => !n.isRead).length;
      })
      .addCase(getAllNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Unread Notifications
      .addCase(getUnreadNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUnreadNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.unreadCount = action.payload.length;
      })
      .addCase(getUnreadNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Mark As Read
      .addCase(markAsRead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        state.loading = false;
        const notification = state.notifications.find(n => n.id === action.payload);
        if (notification && !notification.isRead) {
          notification.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAsRead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Mark All As Read
      .addCase(markAllAsRead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.loading = false;
        state.notifications.forEach(n => n.isRead = true);
        state.unreadCount = 0;
      })
      .addCase(markAllAsRead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Send Notification
      .addCase(sendNotification.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendNotification.fulfilled, (state, action) => {
        state.loading = false;
        // Notification sent successfully
      })
      .addCase(sendNotification.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create Announcement
      .addCase(createAnnouncement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAnnouncement.fulfilled, (state, action) => {
        state.loading = false;
        state.announcements.unshift(action.payload);
      })
      .addCase(createAnnouncement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Announcements
      .addCase(getAnnouncements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAnnouncements.fulfilled, (state, action) => {
        state.loading = false;
        state.announcements = action.payload;
      })
      .addCase(getAnnouncements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setNotifications, setAnnouncements, addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;