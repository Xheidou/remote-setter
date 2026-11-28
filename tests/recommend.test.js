// Blocs proches : cotation, puis style, puis répétitions (node --test tests/*.test.js)
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recommend} from '../src/ui/filters.js';

// bloc de test : cotation (difficulté Aurora) et répétitions à 40°, profil des prises de main déjà connu
const mk = (id, d, asc, dom) => ({id, name: id, setter: '', stats: [[40, '', asc, 3, d, 0]], _prof: {counts: {[dom]: 3}, dom}});
const typeOf = () => '';
const ref = mk('ref', 18.2, 100, 'edge');                         // 6b à 40°, réglettes
const list = [ref,
  mk('a', 18.4, 50, 'jug'), mk('b', 17.6, 900, 'edge'), mk('c', 18, 10, 'edge'), mk('d', 18.1, 5000, 'sloper'), mk('e', 17.9, 20, 'edge'),
  mk('up1', 19, 30, 'edge'), mk('up2', 19.2, 800, 'jug'), mk('up3', 18.6, 400, 'edge'),     // 6b+ (19)
  mk('hard', 20, 9999, 'edge'), mk('easy', 17, 9999, 'edge'), {id: 'x', name: 'x', setter: '', stats: [[45, '', 99, 3, 18, 0]], _prof: {counts: {}, dom: ''}}];

test('même cotation : même style d\'abord, puis les plus répétés ; un bloc une demi-cotation au-dessus', () => {
  const r = recommend(list, ref, 40, typeOf);
  assert.deepEqual(r.map(x => x.c.id), ['b', 'e', 'c', 'up3']);
  assert.deepEqual(r.map(x => x.up), [false, false, false, true]);
  assert.ok(r.every(x => x.c.id !== 'ref'));
});

test('pas assez de blocs du même style : on complète avec les autres, par répétitions', () => {
  const r = recommend(list, ref, 40, typeOf, {same: 5, above: 2});
  assert.deepEqual(r.map(x => x.c.id), ['b', 'e', 'c', 'd', 'a', 'up3', 'up1']);
});

test('bloc créé : cotation proposée ; sans cotation, pas de recommandation', () => {
  const made = {id: 'b:x', created: true, gradeD: 19, holds: [], _prof: {counts: {jug: 2}, dom: 'jug'}};
  assert.deepEqual(recommend(list, made, 40, typeOf).map(x => x.c.id), ['up2', 'up3', 'up1', 'hard']);
  assert.deepEqual(recommend(list, {...made, gradeD: null, _prof: made._prof}, 40, typeOf), []);
});
