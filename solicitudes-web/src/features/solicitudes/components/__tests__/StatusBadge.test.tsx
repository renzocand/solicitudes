import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../StatusBadge';
import type { Status } from '../../types';
import { ESTADOS_CONFIG } from '../../types';

describe('StatusBadge', () => {
  const casos: Status[] = ['pendiente', 'en_revision', 'aprobada', 'rechazada', 'cerrada'];

  it.each(casos)('muestra el label correcto para "%s"', status => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(ESTADOS_CONFIG[status].label)).toBeInTheDocument();
  });

  it('aplica la clase de color de "pendiente" (amber)', () => {
    render(<StatusBadge status="pendiente" />);
    const badge = screen.getByText('Pendiente');
    expect(badge.className).toMatch(/amber/);
  });

  it('aplica la clase de color de "aprobada" (green)', () => {
    render(<StatusBadge status="aprobada" />);
    const badge = screen.getByText('Aprobada');
    expect(badge.className).toMatch(/green/);
  });

  it('aplica la clase de color de "rechazada" (red)', () => {
    render(<StatusBadge status="rechazada" />);
    const badge = screen.getByText('Rechazada');
    expect(badge.className).toMatch(/red/);
  });
});
