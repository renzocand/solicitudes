import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import solicitudesReducer from '../features/solicitudes/store/solicitudes.slice';
import type { RootState } from '../app/store';

// Reducer raíz combinado: alinea el tipo de preloadedState (Partial<RootState>)
// con el overload de configureStore (patrón oficial de tests de Redux).
const rootReducer = combineReducers({ solicitudes: solicitudesReducer });

/**
 * Crea un store fresco para cada test — evita que el estado de un test
 * contamine el siguiente.
 */
function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

interface Options extends RenderOptions {
  preloadedState?: Partial<RootState>;
  /** Ruta inicial del MemoryRouter (por defecto '/'). */
  initialEntries?: string[];
  /** Si se necesita una ruta con parámetros, p.ej. '/solicitudes/:id'. */
  routePath?: string;
}

/**
 * Renderiza un componente envuelto en Redux Provider + MemoryRouter.
 * Devuelve el store por si el test quiere hacer aserciones sobre el estado.
 */
export function renderWithProviders(
  ui: ReactNode,
  {
    preloadedState,
    initialEntries = ['/'],
    routePath = '/',
    ...renderOptions
  }: Options = {},
) {
  const store = makeStore(preloadedState);

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path={routePath} element={children} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
  }

  const result = render(ui, { wrapper: Wrapper, ...renderOptions });
  return { store, ...result };
}
