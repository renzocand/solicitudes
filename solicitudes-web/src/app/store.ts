import { configureStore } from '@reduxjs/toolkit';
import solicitudesReducer from '../features/solicitudes/store/solicitudes.slice';

export const store = configureStore({
  reducer: {
    solicitudes: solicitudesReducer,
  },
});

export type RootState  = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
