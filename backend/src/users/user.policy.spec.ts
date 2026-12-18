import {UserPolicy} from "./user.policy.js";
import type {UserEntity} from "./user.entity.js";

describe('UserPolicy.manage', () => {
    const policy = new UserPolicy();
    const as = (role: UserEntity['role']) => ({role}) as UserEntity;

    it('lader en admin administrere brugerne', () => {
        expect(policy.manage(as('admin'))).toBe(true);
    });

    it.each(['coordinator', 'tutor', 'lector', 'student'] as const)('afviser %s', (role) => {
        expect(policy.manage(as(role))).toBe(false);
    });

    it('afviser en, der ikke er logget ind', () => {
        expect(policy.manage(null)).toBe(false);
    });
});