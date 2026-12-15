import assert from 'node:assert/strict';
import { label, roleLabel } from '../src/utils/format.ts';
assert.equal(roleLabel('BE'), 'BANK and DISCOM Executive');
assert.equal(label('BE'), 'BANK and DISCOM Executive');
assert.equal(roleLabel('BH'), 'Bank and Discom Head (BDH)');
assert.equal(roleLabel('ABDH'), 'Assistant Bank and Discom Head (ABDH)');
assert.equal(roleLabel('ACCOUNTANT'), 'Accountant');
assert.equal(roleLabel('DISCOM'), 'Bank and Discom Head (BDH)');
assert.equal(roleLabel('AH'), 'Admin Head');
assert.equal(roleLabel('MD'), 'Managing Director');
assert.equal(roleLabel('OH'), 'Operation Head');
assert.equal(roleLabel('AOH'), 'Assistant Operation Head (AOH)');
assert.equal(roleLabel('PC'), 'Process Coordinator');
assert.equal(roleLabel('UNKNOWN'), 'UNKNOWN');
import { navigationFor } from '../src/app/navigation.ts';
import { assignmentRolesFor, matchingActions } from '../src/features/cases/actions.ts';

const roles = ['MD', 'PC', 'AH', 'AE', 'BH', 'ABDH', 'BE', 'OH', 'AOH', 'OE', 'VDR', 'DISCOM', 'CP', 'RM', 'ACCOUNTANT'];
for (const role of roles) {
  const navigation = navigationFor(role);
  assert(navigation.includes('PIPELINE'), `${role} can access the pipeline`);
  assert.equal(navigation.includes('CUSTOMERS'), ['MD', 'PC', 'AH'].includes(role));
  assert.equal(navigation.includes('TEAM'), role === 'MD');
  assert.equal(navigation.includes('VALUES'), false);
  assert.equal(navigation.includes('MASTER'), ['MD', 'PC'].includes(role));
}
assert.deepEqual(navigationFor('UNKNOWN'), []);

const actions = { caseId: 'case-1', status: 'BANK_LOAN', version: 3, availableTransitions: ['A', 'B'], currentDepartments: ['BANK'], responsibleRoles: ['BE'] };
assert.deepEqual(matchingActions('case-1', 'BANK_LOAN', 3, ['B', 'C'], actions)?.availableTransitions, ['B']);
assert.equal(matchingActions('case-2', 'BANK_LOAN', 3, ['A'], actions), null);
assert.equal(matchingActions('case-1', 'OTHER', 3, ['A'], actions), null);
assert.equal(matchingActions('case-1', 'BANK_LOAN', 4, ['A'], actions), null);
assert.equal(matchingActions('case-1', 'BANK_LOAN', undefined, ['A'], actions), null);

assert.deepEqual(assignmentRolesFor('AH', 'BANK_LOAN', false), ['CP', 'RM']);
assert.deepEqual(assignmentRolesFor('AH', 'BANK_LOAN', true), ['AE', 'CP', 'RM']);
assert.deepEqual(assignmentRolesFor('BH', 'BANK_LOAN', false), ['BE', 'ABDH']);
assert.deepEqual(assignmentRolesFor('BH', 'BANK_LOAN_DONE', false), ['BE', 'CP']);
assert.deepEqual(assignmentRolesFor('ABDH', 'BANK_LOAN_DONE', false), ['BE', 'CP']);
assert.deepEqual(assignmentRolesFor('ABDH', 'BANK_LOAN', false), assignmentRolesFor('BH', 'BANK_LOAN', false));
assert.deepEqual(assignmentRolesFor('DISCOM', 'BANK_LOAN', false), assignmentRolesFor('BH', 'BANK_LOAN', false));
assert.deepEqual(assignmentRolesFor('BH', 'MATERIAL_DISPATCHED', true), ['ABDH']);
assert.deepEqual(assignmentRolesFor('OH', 'MATERIAL_DISPATCHED', false), ['OE', 'AOH']);
assert.deepEqual(assignmentRolesFor('AOH', 'MATERIAL_DISPATCHED', false), ['OE', 'AOH']);
assert.deepEqual(assignmentRolesFor('OH', 'SEND_TO_VENDOR', false), ['VDR', 'AOH']);
assert.deepEqual(assignmentRolesFor('VDR', 'SEND_TO_VENDOR', true), []);
console.log('Role navigation and case action checks passed');

assert.deepEqual(assignmentRolesFor('AH', 'ADMIN_REVIEW', false), ['CP', 'RM']);
assert.ok(assignmentRolesFor('MD', 'ADMIN_REVIEW', false).includes('CP'));
