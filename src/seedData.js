export const FREQUENCY_LABEL = 'Mantenimiento Semanal';

export const TECHNICIAN_OPTIONS = ['Manuel', 'Alonso', 'Otro'];

export const CATEGORY_OPTIONS = [
  'Plotter Ecosolvente',
  'Impresora DTF',
  'Cortadora Láser',
  'Impresora UV',
  'Corte / Vinil',
  'Acabados',
  'Otro',
];

export const INITIAL_EQUIPMENT = [
  {
    id: 'plotter-xp600-01',
    name: 'Plotter XP600 Ecosolvente 01',
    category: 'Plotter Ecosolvente',
    frequency: FREQUENCY_LABEL,
    active: true,
    order: 1,
    notes: 'Equipo principal de impresión ecosolvente.',
    tasks: [
      { id: 't1', label: 'Limpieza Estación de Capping' },
      { id: 't2', label: 'Limpieza Estación de Cabezal' },
      { id: 't3', label: 'Limpieza Pinch rollers' },
      { id: 't4', label: 'Limpieza Plancha Delantera/Trasera' },
      { id: 't5', label: 'Limpieza Cinta Encoder' },
      { id: 't6', label: 'Lubricación Riel del Cabezal' },
      { id: 't7', label: 'Limpieza Exterior' },
      { id: 't8', label: 'Limpieza Botella de desecho (Tinta)' },
    ],
  },
  {
    id: 'plotter-xp600-02',
    name: 'Plotter XP600 Ecosolvente 02',
    category: 'Plotter Ecosolvente',
    frequency: FREQUENCY_LABEL,
    active: true,
    order: 2,
    notes: 'Segundo plotter de impresión ecosolvente.',
    tasks: [
      { id: 't1', label: 'Limpieza Estación de Capping' },
      { id: 't2', label: 'Limpieza Estación de Cabezal' },
      { id: 't3', label: 'Limpieza Pinch rollers' },
      { id: 't4', label: 'Limpieza Plancha Delantera/Trasera' },
      { id: 't5', label: 'Limpieza Cinta Encoder' },
      { id: 't6', label: 'Lubricación Riel del Cabezal' },
      { id: 't7', label: 'Limpieza Exterior' },
      { id: 't8', label: 'Limpieza Botella de desecho (Tinta)' },
    ],
  },
  {
    id: 'dtf-pro60-a1',
    name: 'DTF/PRO60-A1',
    category: 'Impresora DTF',
    frequency: FREQUENCY_LABEL,
    active: true,
    order: 3,
    notes: 'Línea DTF completa con shaker y horno de curado.',
    tasks: [
      { id: 't1', label: 'Limpieza Estación de Capping' },
      { id: 't2', label: 'Limpieza Estación de Cabezal' },
      { id: 't3', label: 'Humectación Capping' },
      { id: 't4', label: 'Limpieza Pinch rollers' },
      { id: 't5', label: 'Limpieza Plancha Delantera/Trasera' },
      { id: 't6', label: 'Limpieza Cinta Encoder' },
      { id: 't7', label: 'Lubricación Riel del Cabezal' },
      { id: 't8', label: 'Limpieza Exterior' },
      { id: 't9', label: 'Limpieza Shaker' },
      { id: 't10', label: 'Limpieza Horno' },
      { id: 't11', label: 'Limpieza Botella de desecho (Tinta)' },
    ],
  },
  {
    id: 'atomstack-s20-pro',
    name: 'AtomStack S20 Pro',
    category: 'Cortadora Láser',
    frequency: FREQUENCY_LABEL,
    active: true,
    order: 4,
    notes: 'Módulo de grabado y corte láser.',
    tasks: [
      { id: 't1', label: 'Limpieza Exterior' },
      { id: 't2', label: 'Limpieza Cabezal' },
      { id: 't3', label: 'Limpieza Lente' },
    ],
  },
];

function isoDaysAgo(daysAgo, hour = 10, minute = 15) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function getWeekInfo(dateInput = new Date()) {
  const date = new Date(dateInput);
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  const weekYear = utc.getUTCFullYear();
  return {
    weekKey: `${weekYear}-W${String(weekNumber).padStart(2, '0')}`,
    weekNumber,
    weekYear,
    label: `Semana ${weekNumber} · ${weekYear}`,
  };
}

export function createDemoLogs() {
  const currentWeek = getWeekInfo(new Date());
  const prevDate = new Date();
  prevDate.setDate(prevDate.getDate() - 7);
  const prevWeek = getWeekInfo(prevDate);

  const p1 = INITIAL_EQUIPMENT[0];
  const p2 = INITIAL_EQUIPMENT[1];
  const dtf = INITIAL_EQUIPMENT[2];
  const laser = INITIAL_EQUIPMENT[3];

  return [
    {
      id: 'demo-log-1',
      isDemo: true,
      equipmentId: p1.id,
      equipmentName: p1.name,
      equipmentCategory: p1.category,
      technicianRole: 'Manuel',
      technicianName: 'Manuel',
      frequency: FREQUENCY_LABEL,
      weekKey: currentWeek.weekKey,
      performedAt: isoDaysAgo(1, 9, 40),
      createdAt: isoDaysAgo(1, 9, 40),
      tasks: p1.tasks.map((t) => ({ id: t.id, label: t.label, completed: true })),
      completedCount: p1.tasks.length,
      totalCount: p1.tasks.length,
      hasAnomaly: false,
      anomalyDescription: '',
    },
    {
      id: 'demo-log-2',
      isDemo: true,
      equipmentId: dtf.id,
      equipmentName: dtf.name,
      equipmentCategory: dtf.category,
      technicianRole: 'Alonso',
      technicianName: 'Alonso',
      frequency: FREQUENCY_LABEL,
      weekKey: currentWeek.weekKey,
      performedAt: isoDaysAgo(0, 11, 20),
      createdAt: isoDaysAgo(0, 11, 20),
      tasks: dtf.tasks.map((t) => ({
        id: t.id,
        label: t.label,
        completed: t.id !== 't10',
      })),
      completedCount: dtf.tasks.length - 1,
      totalCount: dtf.tasks.length,
      hasAnomaly: true,
      anomalyDescription:
        'El ventilador trasero del horno hace ruido ligero al arrancar; conviene revisar limpieza de aspas y rodamiento la próxima semana.',
    },
    {
      id: 'demo-log-3',
      isDemo: true,
      equipmentId: p2.id,
      equipmentName: p2.name,
      equipmentCategory: p2.category,
      technicianRole: 'Manuel',
      technicianName: 'Manuel',
      frequency: FREQUENCY_LABEL,
      weekKey: prevWeek.weekKey,
      performedAt: isoDaysAgo(7, 16, 10),
      createdAt: isoDaysAgo(7, 16, 10),
      tasks: p2.tasks.map((t) => ({ id: t.id, label: t.label, completed: true })),
      completedCount: p2.tasks.length,
      totalCount: p2.tasks.length,
      hasAnomaly: false,
      anomalyDescription: '',
    },
    {
      id: 'demo-log-4',
      isDemo: true,
      equipmentId: laser.id,
      equipmentName: laser.name,
      equipmentCategory: laser.category,
      technicianRole: 'Otro',
      technicianName: 'Carlos (Turno tarde)',
      frequency: FREQUENCY_LABEL,
      weekKey: prevWeek.weekKey,
      performedAt: isoDaysAgo(8, 17, 5),
      createdAt: isoDaysAgo(8, 17, 5),
      tasks: laser.tasks.map((t) => ({ id: t.id, label: t.label, completed: true })),
      completedCount: laser.tasks.length,
      totalCount: laser.tasks.length,
      hasAnomaly: false,
      anomalyDescription: '',
    },
  ];
}
