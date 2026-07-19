import { AccessTokenClaim } from '@/modules/auth/services/index.ts';

// NestJS Fastify 中间件通过 middie 接收原始 Node.js 对象。
// 扩展 IncomingMessage，使中间件写入的属性获得正确类型。
declare module 'http' {
    interface IncomingMessage {
        /** middie 会在中间件运行前从 FastifyRequest.id 复制此值 */
        id?: string | number;
        /** 由 RequestPreprocessingMiddleware 写入，拦截器经 request.raw.version 读取 */
        version?: string;
    }
}

declare module 'fastify' {
    interface FastifyRequest {
        jwtClaim?: AccessTokenClaim;
    }
}

export {};
