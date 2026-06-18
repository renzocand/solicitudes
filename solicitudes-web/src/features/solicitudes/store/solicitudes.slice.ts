import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Solicitud, SolicitudDetalle, Status } from '../types';
import type { Conteos, PageResponse } from '../services/solicitudesApi';
import {
  fetchSolicitudes,
  fetchConteos,
  fetchSolicitudById,
  createSolicitud,
  updateSolicitud,
  cambiarEstado,
  deleteSolicitud,
} from './solicitudes.thunks';

// ── Estado ────────────────────────────────────────────────────────────────────

interface FiltrosUI {
  search:   string;
  priority: string;
  category: string;
  status:   Status | '';
  sortKey:  string;
  sortDir:  'asc' | 'desc';
  page:     number;
}

interface SolicitudesState {
  // Lista paginada
  items:         Solicitud[];
  totalElements: number;
  loadingList:   boolean;
  errorList:     string | null;

  // Conteos globales por estado (sidebar)
  conteos: Conteos;

  // Detalle
  detalle:        SolicitudDetalle | null;
  loadingDetalle: boolean;
  errorDetalle:   string | null;

  // Operaciones de escritura
  saving:      boolean;
  errorSaving: string | null;

  // Filtros / paginación activos en la UI
  filtros: FiltrosUI;
}

const initialFiltros: FiltrosUI = {
  search:   '',
  priority: '',
  category: '',
  status:   '',
  sortKey:  'lastChangeDate',
  sortDir:  'desc',
  page:     0,
};

const conteosVacios: Conteos = {
  todos: 0, pendiente: 0, en_revision: 0, aprobada: 0, rechazada: 0, cerrada: 0,
};

const initialState: SolicitudesState = {
  items:         [],
  totalElements: 0,
  loadingList:   false,
  errorList:     null,

  conteos: conteosVacios,

  detalle:        null,
  loadingDetalle: false,
  errorDetalle:   null,

  saving:      false,
  errorSaving: null,

  filtros: initialFiltros,
};

// ── Slice ─────────────────────────────────────────────────────────────────────

const solicitudesSlice = createSlice({
  name: 'solicitudes',
  initialState,
  reducers: {
    setFiltroStatus(state, action: PayloadAction<Status | ''>) {
      state.filtros.status = action.payload;
      state.filtros.page   = 0;
    },
    setFiltroSearch(state, action: PayloadAction<string>) {
      state.filtros.search = action.payload;
      state.filtros.page   = 0;
    },
    setFiltroPriority(state, action: PayloadAction<string>) {
      state.filtros.priority = action.payload;
      state.filtros.page     = 0;
    },
    setFiltroCategory(state, action: PayloadAction<string>) {
      state.filtros.category = action.payload;
      state.filtros.page     = 0;
    },
    setSort(state, action: PayloadAction<{ key: string }>) {
      if (state.filtros.sortKey === action.payload.key) {
        state.filtros.sortDir = state.filtros.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.filtros.sortKey = action.payload.key;
        state.filtros.sortDir = 'asc';
      }
      state.filtros.page = 0;
    },
    limpiarErrorSaving(state) {
      state.errorSaving = null;
    },
    limpiarDetalle(state) {
      state.detalle       = null;
      state.errorDetalle  = null;
    },
  },
  extraReducers: builder => {
    // ── fetchSolicitudes ──────────────────────────────────────────────────────
    builder
      .addCase(fetchSolicitudes.pending, state => {
        state.loadingList = true;
        state.errorList   = null;
      })
      .addCase(fetchSolicitudes.fulfilled, (state, action: PayloadAction<PageResponse<Solicitud>>) => {
        state.loadingList   = false;
        state.items         = action.payload.content;
        state.totalElements = action.payload.totalElements;
      })
      .addCase(fetchSolicitudes.rejected, (state, action) => {
        state.loadingList = false;
        state.errorList   = action.payload as string;
      });

    // ── fetchConteos ──────────────────────────────────────────────────────────
    builder
      .addCase(fetchConteos.fulfilled, (state, action: PayloadAction<Conteos>) => {
        state.conteos = action.payload;
      });

    // ── fetchSolicitudById ────────────────────────────────────────────────────
    builder
      .addCase(fetchSolicitudById.pending, state => {
        state.loadingDetalle = true;
        state.errorDetalle   = null;
        state.detalle        = null;
      })
      .addCase(fetchSolicitudById.fulfilled, (state, action: PayloadAction<SolicitudDetalle>) => {
        state.loadingDetalle = false;
        state.detalle        = action.payload;
      })
      .addCase(fetchSolicitudById.rejected, (state, action) => {
        state.loadingDetalle = false;
        state.errorDetalle   = action.payload as string;
      });

    // ── create / update / cambiarEstado / delete ──────────────────────────────
    const writePending = (state: SolicitudesState) => {
      state.saving      = true;
      state.errorSaving = null;
    };
    const writeFulfilled = (state: SolicitudesState, action: PayloadAction<SolicitudDetalle>) => {
      state.saving  = false;
      state.detalle = action.payload;
      // Actualizar el item en la lista si ya estaba cargado
      const idx = state.items.findIndex(i => i.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
    };
    const writeRejected = (state: SolicitudesState, action: { payload: unknown }) => {
      state.saving      = false;
      state.errorSaving = action.payload as string;
    };

    builder
      .addCase(createSolicitud.pending,   writePending)
      .addCase(createSolicitud.fulfilled, writeFulfilled)
      .addCase(createSolicitud.rejected,  writeRejected);

    builder
      .addCase(updateSolicitud.pending,   writePending)
      .addCase(updateSolicitud.fulfilled, writeFulfilled)
      .addCase(updateSolicitud.rejected,  writeRejected);

    builder
      .addCase(cambiarEstado.pending,   writePending)
      .addCase(cambiarEstado.fulfilled, writeFulfilled)
      .addCase(cambiarEstado.rejected,  writeRejected);

    builder
      .addCase(deleteSolicitud.pending,   writePending)
      .addCase(deleteSolicitud.fulfilled, writeFulfilled)
      .addCase(deleteSolicitud.rejected,  writeRejected);
  },
});

export const {
  setFiltroStatus,
  setFiltroSearch,
  setFiltroPriority,
  setFiltroCategory,
  setSort,
  limpiarErrorSaving,
  limpiarDetalle,
} = solicitudesSlice.actions;

export default solicitudesSlice.reducer;
