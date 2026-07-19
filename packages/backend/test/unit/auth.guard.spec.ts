import { AuthGuard } from '@/modules/auth/auth.guard.js';

describe('AuthGuard', () => {
    const reflector = {
        getAllAndOverride: vi.fn(),
    };

    const tokenService = {
        verifyToken: vi.fn(),
    };

    const guard = new AuthGuard(reflector as any, tokenService as any);

    const createContext = (request: any) =>
        ({
            switchToHttp: () => ({
                getRequest: () => request,
            }),
            getHandler: () => 'handler',
            getClass: () => 'class',
        }) as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('公开路由无需令牌即可通过', () => {
        reflector.getAllAndOverride.mockReturnValue('public');

        const request: any = { headers: {} };
        const result = guard.canActivate(createContext(request));

        expect(result).toBe(true);
        expect(request.jwtClaim).toBeUndefined();
    });

    it('私有路由携带有效令牌时应附加用户信息', () => {
        reflector.getAllAndOverride.mockReturnValue('required');
        tokenService.verifyToken.mockReturnValue({
            sub: 'u_1',
            tokenType: 'access',
            iat: 1,
            exp: 2,
            jti: 'jti_1',
        });

        const request: any = { headers: { authorization: 'Bearer access-token' } };
        const result = guard.canActivate(createContext(request));

        expect(result).toBe(true);
        expect(tokenService.verifyToken).toHaveBeenCalledWith('access-token', 'access');
        expect(request.jwtClaim?.sub).toBe('u_1');
    });

    it('私有路由携带无效令牌时应抛出异常', () => {
        reflector.getAllAndOverride.mockReturnValue('required');
        tokenService.verifyToken.mockReturnValue(null);

        const request: any = { headers: { authorization: 'Bearer bad-token' } };

        expect(() => guard.canActivate(createContext(request))).toThrow('访问令牌无效或已过期');
    });
});
