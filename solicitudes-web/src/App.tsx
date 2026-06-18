import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router';
import { store } from './app/store';
import { useAppSelector } from './app/hooks';
import { selectConteos } from './features/solicitudes/store/solicitudes.selectors';
import { BandejasNav } from './features/solicitudes/components/BandejasNav';
import { ListadoPage } from './features/solicitudes/pages/ListadoPage';
import { DetallePage } from './features/solicitudes/pages/DetallePage';
import { FormPage } from './features/solicitudes/pages/FormPage';

function Layout() {
  const conteos = useAppSelector(selectConteos);

  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen">
      <header className="bg-white border-b border-gray-200 px-6 h-14 flex items-center justify-between">
        <span className="font-bold text-blue-700">Gestor de Solicitudes</span>
        <span className="text-sm text-gray-500">operador · ENTIDAD</span>
      </header>

      <div className="flex">
        <BandejasNav conteos={conteos} />
        <main className="flex-1 min-w-0 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/solicitudes" replace />} />
            <Route path="solicitudes"            element={<ListadoPage />} />
            <Route path="solicitudes/nueva"      element={<FormPage mode="create" />} />
            <Route path="solicitudes/:id"        element={<DetallePage />} />
            <Route path="solicitudes/:id/editar" element={<FormPage mode="edit" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
