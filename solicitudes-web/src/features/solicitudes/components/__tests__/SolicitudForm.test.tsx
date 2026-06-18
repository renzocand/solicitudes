import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SolicitudForm } from '../SolicitudForm';

// SolicitudForm no depende de Redux ni de Router — render directo
function renderForm(props?: Partial<React.ComponentProps<typeof SolicitudForm>>) {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  render(
    <SolicitudForm
      mode="create"
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onSubmit, onCancel };
}

// ── Renders iniciales ─────────────────────────────────────────────────────────

describe('SolicitudForm — render', () => {
  it('muestra todos los campos obligatorios', () => {
    renderForm();
    expect(screen.getByLabelText(/título/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/descripción/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/solicitante/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/categoría/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/prioridad/i)).toBeInTheDocument();
  });

  it('estado aparece deshabilitado en modo crear', () => {
    renderForm({ mode: 'create' });
    const estadoInput = screen.getByDisplayValue('Pendiente');
    expect(estadoInput).toBeDisabled();
  });

  it('muestra "Actualizar" en modo edición y "Guardar" en modo crear', () => {
    const { rerender } = render(
      <SolicitudForm mode="create" onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument();

    rerender(
      <SolicitudForm mode="edit" estadoActual="Pendiente" onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: /actualizar/i })).toBeInTheDocument();
  });

  it('pre-rellena los campos en modo edición', () => {
    renderForm({
      mode: 'edit',
      initialData: {
        title:       'Mi título',
        description: 'Una descripción larga de prueba.',
        requester:   'Juan',
        category:    'compras',
        priority:    'alta',
      },
    });
    expect(screen.getByDisplayValue('Mi título')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Juan')).toBeInTheDocument();
  });
});

// ── Validaciones (Zod + RHF) ──────────────────────────────────────────────────

describe('SolicitudForm — validaciones (RN-04, §9)', () => {
  it('muestra errores en todos los campos si se envía vacío', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(await screen.findByText(/el título es requerido/i)).toBeInTheDocument();
    expect(await screen.findByText(/la descripción es requerida/i)).toBeInTheDocument();
    expect(await screen.findByText(/el solicitante es requerido/i)).toBeInTheDocument();
    expect(await screen.findByText(/selecciona una categoría válida/i)).toBeInTheDocument();
    expect(await screen.findByText(/selecciona una prioridad válida/i)).toBeInTheDocument();
  });

  it('muestra error cuando el título tiene menos de 3 caracteres', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/título/i), 'ab');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(await screen.findByText(/al menos 3 caracteres/i)).toBeInTheDocument();
  });

  it('muestra error cuando la descripción tiene menos de 10 caracteres', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/descripción/i), 'corta');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(await screen.findByText(/al menos 10 caracteres/i)).toBeInTheDocument();
  });

  it('NO llama onSubmit si el formulario es inválido', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.click(screen.getByRole('button', { name: /guardar/i }));

    await screen.findByText(/el título es requerido/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('SÍ llama onSubmit con los datos correctos cuando el formulario es válido', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.type(screen.getByLabelText(/título/i), 'Solicitud de prueba');
    await user.type(screen.getByLabelText(/descripción/i), 'Descripción con más de diez caracteres.');
    await user.type(screen.getByLabelText(/solicitante/i), 'Ana Torres');
    await user.selectOptions(screen.getByLabelText(/categoría/i), 'compras');
    await user.selectOptions(screen.getByLabelText(/prioridad/i), 'media');

    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // RHF llama onSubmit(data, event) — verificamos solo el primer argumento (data)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toEqual({
      title:       'Solicitud de prueba',
      description: 'Descripción con más de diez caracteres.',
      requester:   'Ana Torres',
      category:    'compras',
      priority:    'media',
    });
  });
});

// ── Interacciones ─────────────────────────────────────────────────────────────

describe('SolicitudForm — interacciones', () => {
  it('llama onCancel al hacer clic en Cancelar', async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm();

    await user.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('el error desaparece al corregir el campo', async () => {
    const user = userEvent.setup();
    renderForm();

    // Dispara el error
    await user.click(screen.getByRole('button', { name: /guardar/i }));
    expect(await screen.findByText(/el título es requerido/i)).toBeInTheDocument();

    // Corrige
    await user.type(screen.getByLabelText(/título/i), 'Título válido');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // El error de título ya no aparece
    await waitFor(() =>
      expect(screen.queryByText(/el título es requerido/i)).not.toBeInTheDocument(),
    );
  });
});
