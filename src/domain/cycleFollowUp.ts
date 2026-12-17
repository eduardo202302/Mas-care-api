/**
 * Reglas puras del seguimiento de una reposición: estados, a cuáles se puede
 * pasar desde cada uno y qué datos pide cada paso. Sin base de datos ni Express.
 */

export const followUpStates = [
  'creado',
  'avisado',
  'confirmado',
  'cancelado',
  'preparado',
  'entregado_mensajero',
  'entregado',
  'entregado_domicilio',
  'entregado_cliente',
  'compra_externa',
  'reenviar',
] as const;
export type FollowUpState = (typeof followUpStates)[number];

export const followUpChannels = ['whatsapp', 'email', 'telegram', 'call'] as const;

const transitions: Record<FollowUpState, readonly FollowUpState[]> = {
  creado: ['avisado', 'confirmado', 'cancelado'],
  avisado: ['confirmado', 'cancelado', 'compra_externa'],
  confirmado: ['cancelado', 'preparado'],
  preparado: ['entregado_mensajero', 'entregado'],
  // «Reenviar»: el mensajero no pudo entregar; la reposición vuelve a Preparado para enviarla otra vez.
  entregado_mensajero: ['entregado_cliente', 'cancelado', 'reenviar'],
  reenviar: [],
  cancelado: [],
  entregado: ['entregado_cliente'],
  entregado_domicilio: [],
  entregado_cliente: [],
  compra_externa: [],
};

export function isFollowUpState(value: string): value is FollowUpState {
  return (followUpStates as readonly string[]).includes(value);
}

export function allowedNext(state: FollowUpState): readonly FollowUpState[] {
  return transitions[state];
}

export function canFollowUp(from: FollowUpState, to: FollowUpState): boolean {
  return transitions[from].includes(to);
}

/** Estados que cierran la reposición (se registran con su propio flujo: entrega / compra externa). «Entregado Paciente» es el único cierre por entrega; «Entregado a Mensajero» y «Retiro Paciente» son pasos previos y la dejan abierta. */
export function isClosingState(state: FollowUpState): state is 'entregado_cliente' | 'compra_externa' {
  return state === 'entregado_cliente' || state === 'compra_externa';
}

export type FollowUpField =
  | 'channel'
  | 'contact_name'
  | 'note'
  | 'pickup_on'
  | 'delivered_by'
  | 'pharmacy'
  | 'purchased_on'
  | 'quantity';

/** Campos obligatorios por estado destino. Los no listados son opcionales o no aplican. */
export const requiredFields: Record<FollowUpState, readonly FollowUpField[]> = {
  creado: [],
  avisado: ['channel', 'contact_name'],
  confirmado: ['channel', 'contact_name'],
  cancelado: ['channel', 'contact_name', 'note'],
  preparado: [],
  entregado_mensajero: [],
  entregado: [],
  entregado_domicilio: ['delivered_by'],
  entregado_cliente: [],
  compra_externa: ['pharmacy', 'purchased_on', 'quantity', 'contact_name'],
  reenviar: ['note'],
};

export type FollowUpValues = Partial<Record<FollowUpField, string | number | null | undefined>>;

/** Devuelve los campos obligatorios que faltan o vienen vacíos. */
export function missingFields(to: FollowUpState, values: FollowUpValues): FollowUpField[] {
  return requiredFields[to].filter((field) => {
    const value = values[field];
    return value === undefined || value === null || (typeof value === 'string' && !value.trim());
  });
}
