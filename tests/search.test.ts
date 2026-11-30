import { describe, expect, it } from 'vitest';
import { escapeLike, foldText, idIn, likePattern } from '../src/lib/search.js';

describe('foldText', () => {
  it('strips accents and lowercases', () => {
    expect(foldText('José')).toBe('jose');
    expect(foldText('JOSÉ')).toBe('jose');
    expect(foldText('Ñandú Güemes')).toBe('nandu guemes');
    expect(foldText('Françoise')).toBe('francoise');
  });

  it('makes accented and plain spellings equal', () => {
    expect(foldText('jose')).toBe(foldText('José'));
    expect(foldText('MUÑOZ')).toBe(foldText('munoz'));
  });

  it('trims and keeps inner spacing and digits', () => {
    expect(foldText('  María  Pérez 123 ')).toBe('maria  perez 123');
    expect(foldText('   ')).toBe('');
  });
});

describe('escapeLike', () => {
  it('escapes LIKE wildcards and the escape character', () => {
    expect(escapeLike('100%')).toBe('100\\%');
    expect(escapeLike('a_b')).toBe('a\\_b');
    expect(escapeLike('a\\b')).toBe('a\\\\b');
    expect(escapeLike('50%_\\')).toBe('50\\%\\_\\\\');
  });

  it('leaves ordinary text untouched', () => {
    expect(escapeLike('jose perez')).toBe('jose perez');
  });
});

describe('likePattern / idIn', () => {
  it('folds, escapes and wraps the search text', () => {
    expect(likePattern('  José_100% ')).toBe('%jose\\_100\\%%');
  });

  it('builds the Prisma id condition', () => {
    expect(idIn(['a', 'b'])).toEqual({ id: { in: ['a', 'b'] } });
  });
});
