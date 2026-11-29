import {describe, expect, it} from 'vitest';
import {authReducer, logout, refreshThunk, type AuthState} from './authSlice';

describe('authSlice', () => {
    it('refresh replaces the access token and keeps the refresh token', () => {
        const signedIn: AuthState = {
            ...authReducer(undefined, {type: '@@INIT'}),
            token: 'access-1',
            refreshToken: 'refresh-1',
            status: 'loading',
        };

        const refreshed = refreshThunk.fulfilled({accessToken: 'access-2'}, 'req-1');

        expect(authReducer(signedIn, refreshed)).toMatchObject({
            token: 'access-2',
            refreshToken: 'refresh-1',
            status: 'authenticated',
        });
    });

    it('logout clears both tokens and puts the session back to idle', () => {
        const signedIn: AuthState = {
            ...authReducer(undefined, {type: '@@INIT'}),
            token: 'access-1',
            refreshToken: 'refresh-1',
            status: 'authenticated',
        };

        expect(authReducer(signedIn, logout())).toMatchObject({
            token: null,
            refreshToken: null,
            status: 'idle',
        });
    });
});
