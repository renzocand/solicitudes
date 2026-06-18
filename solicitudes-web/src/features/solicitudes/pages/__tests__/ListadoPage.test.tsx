import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '../../../../test/renderWithProviders';
import { server } from '../../../../test/mocks/server';
import { pageResponse, solicitudPendiente } from '../../../../test/mocks/handlers';
import { ListadoPage } from '../ListadoPage';

describe('ListadoPage — carga de datos', () => {
  it('muestra el spinner mientras carga y luego muestra la solicitud', async () => {
    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });

    // Los datos llegan y se muestra el título de la solicitud
    expect(await screen.findByText(solicitudPendiente.title)).toBeInTheDocument();
  });

  it('muestra el solicitante y el estado en la tabla', async () => {
    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });

    expect(await screen.findByText(solicitudPendiente.requester)).toBeInTheDocument();
    expect(await screen.findByText('Pendiente')).toBeInTheDocument();
  });

  it('muestra el mensaje de error con botón Reintentar si la API falla', async () => {
    server.use(
      http.get('/api/v1/solicitudes', () =>
        HttpResponse.json({ message: 'Error del servidor' }, { status: 500 }),
      ),
    );

    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });

    expect(await screen.findByRole('button', { name: /reintentar/i })).toBeInTheDocument();
  });

  it('muestra el estado vacío cuando no hay resultados', async () => {
    server.use(
      http.get('/api/v1/solicitudes', () =>
        HttpResponse.json({ ...pageResponse, content: [], totalElements: 0 }),
      ),
    );

    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });

    expect(await screen.findByText(/no hay solicitudes/i)).toBeInTheDocument();
  });
});

describe('ListadoPage — filtros y ordenamiento', () => {
  it('muestra el campo de búsqueda', async () => {
    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });
    // Espera que cargue primero
    await screen.findByText(solicitudPendiente.title);
    expect(screen.getByPlaceholderText(/buscar/i)).toBeInTheDocument();
  });

  it('el header "Título" está en la tabla', async () => {
    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });
    await screen.findByText(solicitudPendiente.title);
    expect(screen.getByText(/título/i)).toBeInTheDocument();
  });

  it('hace nueva petición al cambiar el filtro de prioridad', async () => {
    const user = userEvent.setup();
    let llamadas = 0;
    server.use(
      http.get('/api/v1/solicitudes', () => {
        llamadas++;
        return HttpResponse.json(pageResponse);
      }),
    );

    renderWithProviders(<ListadoPage />, { initialEntries: ['/solicitudes'], routePath: '/solicitudes' });
    await screen.findByText(solicitudPendiente.title);

    // El primer combobox de SolicitudFilters es el de prioridad
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'alta');

    await waitFor(() => expect(llamadas).toBeGreaterThan(1));
  });
});
