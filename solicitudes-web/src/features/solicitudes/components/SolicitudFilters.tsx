interface Props {
  search:    string;
  priority:  string;
  category:  string;
  onSearch:    (value: string) => void;
  onPriority:  (value: string) => void;
  onCategory:  (value: string) => void;
}

export function SolicitudFilters({
  search, priority, category,
  onSearch, onPriority, onCategory,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2 mb-3">
      {/* Búsqueda */}
      <div className="relative flex-1 min-w-[220px]">
        <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
        <input
          type="text"
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder="Buscar por código, título o solicitante"
          className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filtro prioridad */}
      <select
        value={priority}
        onChange={e => onPriority(e.target.value)}
        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Prioridad: todas</option>
        <option value="baja">Baja</option>
        <option value="media">Media</option>
        <option value="alta">Alta</option>
        <option value="critica">Crítica</option>
      </select>

      {/* Filtro categoría */}
      <select
        value={category}
        onChange={e => onCategory(e.target.value)}
        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Categoría: todas</option>
        <option value="soporte_ti">Soporte TI</option>
        <option value="rrhh">RR.HH.</option>
        <option value="compras">Compras</option>
        <option value="infraestructura">Infraestructura</option>
        <option value="administracion">Administración</option>
      </select>
    </div>
  );
}
