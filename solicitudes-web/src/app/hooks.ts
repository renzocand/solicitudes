import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';

/** `useDispatch` tipado con `AppDispatch` para reconocer thunks. */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/** `useSelector` tipado con `RootState`. */
export const useAppSelector = <T>(selector: (state: RootState) => T): T =>
  useSelector(selector);
