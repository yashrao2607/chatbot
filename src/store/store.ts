import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import portfolioReducer from './slices/portfolioSlice';
import chatReducer from './slices/chatSlice';
import fdSearchReducer from './slices/fdSearchSlice';
import comparisonReducer from './slices/comparisonSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    portfolio: portfolioReducer,
    chat: chatReducer,
    fdSearch: fdSearchReducer,
    comparison: comparisonReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
