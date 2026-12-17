import { describe, expect, it } from 'vitest';
import { allowedNext, canFollowUp, followUpStates, isClosingState, missingFields } from '../src/domain/cycleFollowUp.js';

describe('cycleFollowUp transitions', () => {
  it('matches the agreed table', () => {
    expect(allowedNext('creado')).toEqual(['avisado', 'confirmado', 'cancelado']);
    expect(allowedNext('avisado')).toEqual(['confirmado', 'cancelado', 'compra_externa']);
    expect(allowedNext('confirmado')).toEqual(['cancelado', 'preparado']);
    expect(allowedNext('preparado')).toEqual(['entregado_mensajero', 'entregado']);
    // El mensajero puede entregar, cancelar o devolver el pedido a Preparado si no pudo entregarlo.
    expect(allowedNext('entregado_mensajero')).toEqual(['entregado_cliente', 'cancelado', 'reenviar']);
    expect(allowedNext('entregado')).toEqual(['entregado_cliente']);
  });

  it('final states have no next state', () => {
    for (const state of ['cancelado', 'entregado_domicilio', 'entregado_cliente', 'compra_externa', 'reenviar'] as const) expect(allowedNext(state)).toEqual([]);
  });

  it('rejects going back or skipping to a non-allowed state', () => {
    expect(canFollowUp('avisado', 'creado')).toBe(false);
    expect(canFollowUp('creado', 'preparado')).toBe(false);
    expect(canFollowUp('confirmado', 'compra_externa')).toBe(false);
    expect(canFollowUp('avisado', 'compra_externa')).toBe(true);
  });

  it('only entregado_cliente and compra_externa close the cycle', () => {
    expect(followUpStates.filter(isClosingState)).toEqual(['entregado_cliente', 'compra_externa']);
  });
});

describe('cycleFollowUp required fields', () => {
  it('cancelado requires a note', () => {
    expect(missingFields('cancelado', { channel: 'call', contact_name: 'Ana', note: '  ' })).toEqual(['note']);
  });

  it('avisado does not require a note', () => {
    expect(missingFields('avisado', { channel: 'whatsapp', contact_name: 'Ana' })).toEqual([]);
  });

  it('compra_externa requires pharmacy, date, quantity and contact', () => {
    expect(missingFields('compra_externa', {})).toEqual(['pharmacy', 'purchased_on', 'quantity', 'contact_name']);
  });

  it('retiro paciente, preparado and mensajero require nothing; domicilio requires who delivers', () => {
    expect(missingFields('entregado', {})).toEqual([]);
    expect(missingFields('entregado_cliente', {})).toEqual([]);
    expect(missingFields('preparado', {})).toEqual([]);
    expect(missingFields('entregado_mensajero', {})).toEqual([]);
    expect(missingFields('entregado_domicilio', {})).toEqual(['delivered_by']);
  });
});
