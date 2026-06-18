import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccionModal } from '../AccionModal';
import type { AccionDisponible } from '../../types';

const accionRechazar: AccionDisponible = {
  destino: 'rechazada',
  accion: 'rechazar',
  requiereComentario: true,
};

const accionEnviar: AccionDisponible = {
  destino: 'en_revision',
  accion: 'enviar_a_revision',
  requiereComentario: false,
};

function renderModal(accion: AccionDisponible | null, comentario = '', error = '') {
  const onComentario = vi.fn();
  const onConfirmar  = vi.fn();
  const onCancelar   = vi.fn();

  render(
    <AccionModal
      accion={accion}
      estadoActual="pendiente"
      comentario={comentario}
      error={error}
      onComentario={onComentario}
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
    />,
  );
  return { onComentario, onConfirmar, onCancelar };
}

describe('AccionModal', () => {
  it('no renderiza nada cuando accion es null', () => {
    const { container } = render(
      <AccionModal
        accion={null}
        estadoActual="pendiente"
        comentario=""
        error=""
        onComentario={vi.fn()}
        onConfirmar={vi.fn()}
        onCancelar={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('muestra el título y la transición correctos', () => {
    renderModal(accionRechazar);
    expect(screen.getByText('Rechazar')).toBeInTheDocument();
    expect(screen.getByText(/pendiente.*rechazada/i)).toBeInTheDocument();
  });

  it('muestra el textarea de comentario', () => {
    renderModal(accionRechazar);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/motivo/i)).toBeInTheDocument();
  });

  it('muestra el error de comentario cuando se pasa', () => {
    renderModal(accionRechazar, '', 'El comentario es obligatorio para esta acción.');
    expect(screen.getByText(/comentario es obligatorio/i)).toBeInTheDocument();
  });

  it('llama onConfirmar al hacer clic en Confirmar', async () => {
    const user = userEvent.setup();
    const { onConfirmar } = renderModal(accionEnviar);

    await user.click(screen.getByRole('button', { name: /confirmar/i }));
    expect(onConfirmar).toHaveBeenCalledOnce();
  });

  it('llama onCancelar al hacer clic en Cancelar', async () => {
    const user = userEvent.setup();
    const { onCancelar } = renderModal(accionRechazar);

    await user.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(onCancelar).toHaveBeenCalledOnce();
  });

  it('llama onCancelar al hacer clic en la X', async () => {
    const user = userEvent.setup();
    const { onCancelar } = renderModal(accionRechazar);

    await user.click(screen.getByRole('button', { name: /✕/i }));
    expect(onCancelar).toHaveBeenCalledOnce();
  });

  it('llama onComentario al escribir en el textarea', async () => {
    const user = userEvent.setup();
    const { onComentario } = renderModal(accionRechazar);

    await user.type(screen.getByRole('textbox'), 'Motivo del rechazo');
    expect(onComentario).toHaveBeenCalled();
  });
});
