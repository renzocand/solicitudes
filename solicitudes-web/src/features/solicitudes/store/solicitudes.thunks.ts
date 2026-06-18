import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../services/solicitudesApi';
import type { ListParams } from '../services/solicitudesApi';
import type { SolicitudCreate, Status } from '../types';

export const fetchSolicitudes = createAsyncThunk(
  'solicitudes/fetchAll',
  async (params: ListParams, { rejectWithValue }) => {
    try {
      return await api.fetchSolicitudes(params);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const fetchConteos = createAsyncThunk(
  'solicitudes/fetchConteos',
  async (_: void, { rejectWithValue }) => {
    try {
      return await api.fetchConteos();
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const fetchSolicitudById = createAsyncThunk(
  'solicitudes/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await api.fetchSolicitudById(id);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const createSolicitud = createAsyncThunk(
  'solicitudes/create',
  async (payload: SolicitudCreate, { rejectWithValue }) => {
    try {
      return await api.createSolicitud(payload);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const updateSolicitud = createAsyncThunk(
  'solicitudes/update',
  async ({ id, payload }: { id: number; payload: SolicitudCreate }, { rejectWithValue }) => {
    try {
      return await api.updateSolicitud(id, payload);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const cambiarEstado = createAsyncThunk(
  'solicitudes/cambiarEstado',
  async (
    { id, status, comentario }: { id: number; status: Status; comentario?: string },
    { rejectWithValue },
  ) => {
    try {
      return await api.cambiarEstado(id, status, comentario);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const deleteSolicitud = createAsyncThunk(
  'solicitudes/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      return await api.deleteSolicitud(id);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);
