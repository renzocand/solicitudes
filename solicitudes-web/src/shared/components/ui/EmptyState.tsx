interface Props {
  message?: string;
}

export function EmptyState({ message = 'No hay solicitudes que coincidan.' }: Props) {
  return (
    <div className="text-center text-gray-400 py-12">
      <p className="text-sm">{message}</p>
    </div>
  );
}
