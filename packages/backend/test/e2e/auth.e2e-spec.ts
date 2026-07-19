import { AppModule } from '@/app.module.js';

import { REFRESH_TOKEN_COOKIE } from '@/constants/index.js';

import { Test } from '@nestjs/testing';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import fastifyCookie from '@fastify/cookie';
import request from 'supertest';

const getCookieByName = (setCookieHeaders: string | string[] | undefined, name: string): string => {
    if (!setCookieHeaders) return '';
    const normalizedHeaders = Array.isArray(setCookieHeaders)
        ? setCookieHeaders
        : [setCookieHeaders];
    const target = normalizedHeaders.find((item) => item.startsWith(`${name}=`));
    if (!target) return '';
    return target.split(';')[0];
};

describe('认证（端到端测试）', () => {
    let app: NestFastifyApplication;

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
        await app.register(fastifyCookie);
        await app.init();
        await app.getHttpAdapter().getInstance().ready();
    });

    afterAll(async () => {
        await app.close();
    });

    it('注册 → 登录 → 刷新令牌流程应正常工作', async () => {
        const suffix = Date.now().toString();
        const registerRes = await request(app.getHttpServer())
            .post('/auth/register')
            .send({
                username: `user_${suffix}`,
                email: `user_${suffix}@example.com`,
                password: 'P@ssw0rd!',
            })
            .expect(201);

        expect(registerRes.body.success).toBe(true);
        expect(registerRes.body.data.accessToken).toBeTruthy();

        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                account: `user_${suffix}@example.com`,
                password: 'P@ssw0rd!',
            })
            .expect(201);

        const refreshCookie = getCookieByName(
            loginRes.headers['set-cookie'],
            REFRESH_TOKEN_COOKIE.NAME
        );
        expect(refreshCookie).toContain(`${REFRESH_TOKEN_COOKIE.NAME}=`);

        const refreshRes = await request(app.getHttpServer())
            .post('/auth/refresh-token')
            .set('Cookie', refreshCookie)
            .expect(201);

        expect(refreshRes.body.success).toBe(true);
        expect(refreshRes.body.data.accessToken).toBeTruthy();
    });

    it('无状态模式下重复使用旧刷新令牌仍应成功', async () => {
        const suffix = Date.now().toString();
        const registerRes = await request(app.getHttpServer())
            .post('/auth/register')
            .send({
                username: `replay_${suffix}`,
                email: `replay_${suffix}@example.com`,
                password: 'P@ssw0rd!',
            })
            .expect(201);

        const oldRefreshCookie = getCookieByName(
            registerRes.headers['set-cookie'],
            REFRESH_TOKEN_COOKIE.NAME
        );

        await request(app.getHttpServer())
            .post('/auth/refresh-token')
            .set('Cookie', oldRefreshCookie)
            .expect(201);

        const replayRes = await request(app.getHttpServer())
            .post('/auth/refresh-token')
            .set('Cookie', oldRefreshCookie)
            .expect(201);

        expect(replayRes.body.success).toBe(true);
        expect(replayRes.body.data.accessToken).toBeTruthy();
    });

    it('无状态模式下应接受并发刷新令牌请求', async () => {
        const suffix = Date.now().toString();
        const registerRes = await request(app.getHttpServer())
            .post('/auth/register')
            .send({
                username: `parallel_${suffix}`,
                email: `parallel_${suffix}@example.com`,
                password: 'P@ssw0rd!',
            })
            .expect(201);

        const refreshCookie = getCookieByName(
            registerRes.headers['set-cookie'],
            REFRESH_TOKEN_COOKIE.NAME
        );

        const [firstRes, secondRes] = await Promise.all([
            request(app.getHttpServer()).post('/auth/refresh-token').set('Cookie', refreshCookie),
            request(app.getHttpServer()).post('/auth/refresh-token').set('Cookie', refreshCookie),
        ]);

        expect(firstRes.status).toBe(201);
        expect(secondRes.status).toBe(201);
    });
});
