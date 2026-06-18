import type { RootState } from '../../../app/store';

const sel = (s: RootState) => s.solicitudes;

export const selectItems         = (s: RootState) => sel(s).items;
export const selectTotalElements = (s: RootState) => sel(s).totalElements;
export const selectLoadingList   = (s: RootState) => sel(s).loadingList;
export const selectErrorList     = (s: RootState) => sel(s).errorList;

export const selectDetalle        = (s: RootState) => sel(s).detalle;
export const selectLoadingDetalle = (s: RootState) => sel(s).loadingDetalle;
export const selectErrorDetalle   = (s: RootState) => sel(s).errorDetalle;

export const selectSaving      = (s: RootState) => sel(s).saving;
export const selectErrorSaving = (s: RootState) => sel(s).errorSaving;

export const selectFiltros = (s: RootState) => sel(s).filtros;

/**
 * Conteos globales por estado para el sidebar. Vienen del backend
 * (GET /solicitudes/conteos), independientes de la paginación y los filtros
 * activos — no se derivan de la página visible.
 */
export const selectConteos = (s: RootState) => sel(s).conteos;
