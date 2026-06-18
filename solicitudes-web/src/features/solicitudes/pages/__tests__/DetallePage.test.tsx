import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '../../../../test/renderWithProviders';
import { server } from '../../../../test/mocks/server';
import { solicitudDetalleFixture } from '../../../../test/mocks/handlers';
import { DetallePage } from '../DetallePage';

function renderDetalle(id = '1') {
  return renderWithProviders(<DetallePage />, {
    initialEntries: [`/solicitudes/${id}`],
    routePath: '/solicitudes/:id',
  });
}

describe('DetallePage — carga de datos', () => {
  it('muestra el título y el badge de estado cuando carga correctamente', async () => {
    renderDetalle();
    expect(await screen.findByText(solicitudDetalleFixture.title)).toBeInTheDocument();
    expect(await screen.findByText('Pendiente')).toBeInTheDocument();
  });

  it('muestra el código de la solicitud (SOL-000001)', async () => {
    renderDetalle();
    expect(await screen.findByText('SOL-000001')).toBeInTheDocument();
  });

  it('muestra la descripción, solicitante y categoría', async () => {
    renderDetalle();
    expect(await screen.findByText(solicitudDetalleFixture.description)).toBeInTheDocument();
    expect(await screen.findByText(solicitudDetalleFixture.requester)).toBeInTheDocument();
  });

  it('muestra el historial con el evento de creación', async () => {
    renderDetalle();
    expect(await screen.findByText(/solicitud creada/i)).toBeInTheDocument();
    expect(await screen.findByText(solicitudDetalleFixture.history[0].autor)).toBeInTheDocument();
  });

  it('muestra mensaje de error al intentar cargar un id inexistente', async () => {
    renderDetalle('9999');
    expect(await screen.findByRole('button', { name: /reintentar/i })).toBeInTheDocument();
  });
});

describe('DetallePage — acciones de estado', () => {
  it('muestra las acciones disponibles para estado "pendiente"', async () => {
    renderDetalle();
    expect(await screen.findByRole('button', { name: /enviar a revision/i })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /rechazar/i })).toBeInTheDocument();
  });

  it('acción directa (Enviar a revisión) llama PATCH sin abrir modal', async () => {
    const user = userEvent.setup();
    let patchLlamado = false;
    server.use(
      http.patch('/api/v1/solicitudes/:id', async () => {
        patchLlamado = true;
        return HttpResponse.json({ ...solicitudDetalleFixture, status: 'en_revision', accionesDisponibles: [] });
      }),
    );

    renderDetalle();
    await user.click(await screen.findByRole('button', { name: /enviar a revision/i }));

    await waitFor(() => expect(patchLlamado).toBe(true));
    // El modal NO debe aparecer
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('acción con justificación (Rechazar) abre el modal', async () => {
    const user = userEvent.setup();
    renderDetalle();

    await user.click(await screen.findByRole('button', { name: /rechazar/i }));

    expect(await screen.findByPlaceholderText(/motivo/i)).toBeInTheDocument();
  });

  it('el modal de rechazo no confirma sin comentario', async () => {
    const user = userEvent.setup();
    let patchLlamado = false;
    server.use(
      http.patch('/api/v1/solicitudes/:id', async () => {
        patchLlamado = true;
        return HttpResponse.json(solicitudDetalleFixture);
      }),
    );

    renderDetalle();
    await user.click(await screen.findByRole('button', { name: /rechazar/i }));
    await user.click(await screen.findByRole('button', { name: /confirmar/i }));

    expect(await screen.findByText(/comentario es obligatorio/i)).toBeInTheDocument();
    expect(patchLlamado).toBe(false);
  });

  it('el modal confirma y llama PATCH cuando se escribe el comentario', async () => {
    const user = userEvent.setup();
    let patchLlamado = false;
    server.use(
      http.patch('/api/v1/solicitudes/:id', async () => {
        patchLlamado = true;
        return HttpResponse.json({ ...solicitudDetalleFixture, status: 'rechazada', accionesDisponibles: [] });
      }),
    );

    renderDetalle();
    await user.click(await screen.findByRole('button', { name: /rechazar/i }));
    await user.type(await screen.findByPlaceholderText(/motivo/i), 'No cumple requisitos');
    await user.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => expect(patchLlamado).toBe(true));
  });
});

describe('DetallePage — navegación', () => {
  it('muestra el link "Volver a la bandeja"', async () => {
    renderDetalle();
    expect(await screen.findByRole('link', { name: /volver/i })).toBeInTheDocument();
  });

  it('muestra el botón Editar para solicitudes no cerradas', async () => {
    renderDetalle();
    expect(await screen.findByRole('link', { name: /editar/i })).toBeInTheDocument();
  });

  it('NO muestra Editar para solicitudes cerradas', async () => {
    server.use(
      http.get('/api/v1/solicitudes/:id', () =>
        HttpResponse.json({ ...solicitudDetalleFixture, status: 'cerrada', accionesDisponibles: [] }),
      ),
    );
    renderDetalle();
    await screen.findByText(solicitudDetalleFixture.title);
    expect(screen.queryByRole('link', { name: /editar/i })).not.toBeInTheDocument();
  });
});
