export const REFILL_PIPELINE_KEY = 'refill_cycles';

export const REFILL_PIPELINE_NAME = 'Ciclos de reposición';
export const REFILL_PIPELINE_DESCRIPTION = 'Seguimiento de cada reposición de medicamentos.';

// Etapas fijas del tablero de reposiciones; el orden del arreglo es su posición.
export const refillStageDefaults = [
  // "Pendiente" es la columna de entrada del tablero: toda reposición nueva empieza ahí.
  { systemStatus: 'to_notify', name: 'Pendiente', color: '#0891b2', isInitial: true },
  { systemStatus: 'notified', name: 'Avisado', color: '#d97706' },
  { systemStatus: 'confirmed', name: 'Confirmado', color: '#0d9488' },
  { systemStatus: 'confirmed', name: 'Cancelado', color: '#dc2626' },
  { systemStatus: 'prepared', name: 'Preparado', color: '#7c3aed' },
  { systemStatus: 'prepared', name: 'Entregado a Mensajero', color: '#2563eb' },
  { systemStatus: 'prepared', name: 'Retiro Paciente', color: '#475569' },
  // Única etapa de cierre: una reposición solo queda cerrada aquí.
  { systemStatus: 'closed', name: 'Entregado Paciente', color: '#16a34a' },
  { systemStatus: 'prepared', name: 'Compra Externa', color: '#0284c7' },
] as const;
