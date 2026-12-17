import {ShiftPolicy} from "./shift.policy.js";
import type {UserEntity} from "../users/user.entity.js";

describe('ShiftPolicy.manage', () => {
    const policy = new ShiftPolicy();
    const as = (role: UserEntity['role']) => ({role}) as UserEntity;

    it.each(['admin', 'coordinator'] as const)('lader %s styre vagterne', (role) => {
        expect(policy.manage(as(role))).toBe(true);
    });

    it.each(['tutor', 'lector', 'student'] as const)('afviser %s', (role) => {
        expect(policy.manage(as(role))).toBe(false);
    });

    it('afviser en, der ikke er logget ind', () => {
        expect(policy.manage(null)).toBe(false);
    });
});