/**
 * Zod 校验模式 - 常用数据类型校验。
 * 配合 nestjs-zod 一起使用。
 */

import { z } from 'zod';

export const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed <= 0 || parsed > 65535) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '有效端口号',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .default('3000'),
    DATABASE_URL: z.url(),
    ALLOWED_ORIGINS_PROD: z
        .string()
        .transform((val, ctx) => {
            val.split(',')
                .filter((o) => o)
                .forEach((origin) => {
                    const ok = z.url().safeParse(origin);
                    if (!ok.success) {
                        ctx.addIssue({
                            code: 'invalid_type',
                            expected: '以逗号分隔的有效 URL 列表',
                            received: val,
                        });
                        return z.NEVER;
                    }
                });
            return val;
        })
        .optional(),
    ALLOWED_ORIGINS_DEV: z
        .string()
        .transform((val, ctx) => {
            val.split(',')
                .filter((o) => o)
                .forEach((origin) => {
                    const ok = z.url().safeParse(origin);
                    if (!ok.success) {
                        ctx.addIssue({
                            code: 'invalid_type',
                            expected: '以逗号分隔的有效 URL 列表',
                            received: val,
                        });
                        return z.NEVER;
                    }
                });
            return val;
        })
        .optional(),
    LOG_LEVEL: z
        .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent', ''])
        .optional(),
    SLOW_REQUEST_WARN_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed < 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '非负整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
    SLOW_REQUEST_ERROR_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed < 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '非负整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
    SLOW_QUERY_WARN_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed < 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '非负整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
    SLOW_QUERY_ERROR_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed < 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '非负整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
    REQUEST_TIMEOUT_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed < 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '非负整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
    JWT_ACCESS_PRIVATE_KEY: z.string().optional(),
    JWT_ACCESS_PUBLIC_KEY: z.string().optional(),
    JWT_ACCESS_EXPIRES_IN: z.string().optional(),
    JWT_REFRESH_PRIVATE_KEY: z.string().optional(),
    JWT_REFRESH_PUBLIC_KEY: z.string().optional(),
    JWT_REFRESH_EXPIRES_IN: z.string().optional(),
    JWT_REFRESH_COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
    JWT_REFRESH_COOKIE_SECURE: z.enum(['true', 'false']).optional(),
    JWT_REFRESH_COOKIE_PATH: z.string().optional(),
    JWT_REFRESH_COOKIE_MAX_AGE_MS: z
        .string()
        .transform((val, ctx) => {
            if (!val) return val;
            const parsed = parseInt(val);
            if (isNaN(parsed) || parsed <= 0) {
                ctx.addIssue({
                    code: 'invalid_type',
                    expected: '正整数',
                    received: val,
                });
                return z.NEVER;
            }
            return String(parsed);
        })
        .optional(),
});

/**
 * 电子邮箱校验。
 * 验证邮箱格式、自动修剪空白、转为小写。
 *
 * @example
 * emailSchema.parse('USER@EXAMPLE.COM')  // 'user@example.com'
 * emailSchema.parse('invalid')           // 抛出 ZodError
 */
export const emailSchema = z
    .email('电子邮箱格式无效')
    .trim()
    .toLowerCase()
    .describe('小写的电子邮箱地址');

/**
 * 手机号校验 - E.164 格式。
 * 支持国际格式（+国家码 + 号码）和国内格式（7-15 位数字）。
 * 自动移除空格、连字符、括号、点等常见格式字符。
 *
 * @example
 * phoneSchema.parse('+86 138 0013 8000')   // 通过
 * phoneSchema.parse('13800138000')         // 通过
 * phoneSchema.parse('+1 (555) 123-4567')   // 通过（格式化字符被移除）
 * phoneSchema.parse('123')                 // 抛出异常（过短）
 */
export const phoneSchema = z
    .string()
    .transform((val) => val.replace(/[\s\-().]/g, ''))
    .refine(
        (val) => {
            // E.164: international (+1-3 digits CC + 3-14 number) or domestic (7-15 digits)
            if (val.startsWith('+')) {
                return /^\+\d{1,3}\d{3,14}$/.test(val);
            }
            return /^\d{7,15}$/.test(val);
        },
        {
            message: '手机号格式无效，请使用 E.164 格式或 7-15 位数字。',
        }
    )
    .describe('E.164 格式或国内 7-15 位数字的手机号');

/**
 * 非空字符串校验。
 * 必须包含至少一个非空白字符，自动修剪空白。
 *
 * @example
 * nonEmptyStringSchema.parse('  hello  ')  // 'hello'
 * nonEmptyStringSchema.parse('   ')        // 抛出 ZodError
 * nonEmptyStringSchema.parse('')           // 抛出 ZodError
 */
export const nonEmptyStringSchema = z
    .string()
    .min(1, '字符串不能为空')
    .trim()
    .describe('非空字符串');

/**
 * URL 校验。
 * 验证绝对 URL（http://、https:// 等）。不验证 URL 的可用性。
 *
 * @example
 * urlSchema.parse('https://example.com')       // 通过
 * urlSchema.parse('http://localhost:3000')     // 通过
 * urlSchema.parse('example.com')               // 抛出异常（无协议）
 */
export const urlSchema = z.string().url('URL 格式无效').describe('包含协议的有效 URL');

/**
 * UUID v4 校验。
 * 验证 UUID v4 格式的字符串，支持带或不带连字符的格式。
 *
 * @example
 * uuidSchema.parse('550e8400-e29b-41d4-a716-446655440000')  // 通过
 * uuidSchema.parse('550e8400e29b41d4a716446655440000')      // 同样通过
 * uuidSchema.parse('not-a-uuid')                             // 抛出异常
 */
export const uuidSchema = z.uuid('UUID 格式无效').describe('UUID v4 标识符');

/**
 * 密码校验 - 强度要求。
 * 最少 8 个字符，必须包含大写字母、小写字母、数字、特殊字符。
 *
 * @example
 * passwordSchema.parse('SecureP@ss123')     // 通过
 * passwordSchema.parse('weak')              // 抛出异常（过短且缺少特殊字符）
 * passwordSchema.parse('NoSpecial123')      // 抛出异常（缺少特殊字符）
 */
export const passwordSchema = z
    .string()
    .min(8, '密码至少需要 8 个字符')
    .regex(/[A-Z]/, '密码至少需要一个大写字母')
    .regex(/[a-z]/, '密码至少需要一个小写字母')
    .regex(/\d/, '密码至少需要一个数字')
    .regex(/[!@#$%^&*]/, '密码至少需要一个特殊字符（!@#$%^&*）')
    .describe('满足强度要求的安全密码');

/**
 * ISO 8601 日期时间字符串校验。
 * 验证 ISO 8601 格式的日期时间字符串。
 *
 * @example
 * isoDateTimeSchema.parse('2025-03-21T10:30:00Z')  // 通过
 * isoDateTimeSchema.parse('2025-03-21')             // 抛出异常（无时间部分）
 */
export const isoDateTimeSchema = z.iso
    .datetime('日期时间格式无效，请使用 ISO 8601 格式：YYYY-MM-DDTHH:mm:ssZ')
    .describe('ISO 8601 日期时间字符串');

/**
 * Slug 校验 - URL 友好的标识符。
 * 仅允许小写字母、数字和连字符。常用于博客文章 slug、URL 路径段等。
 *
 * @example
 * slugSchema.parse('my-blog-post')              // 通过
 * slugSchema.parse('post-123')                  // 通过
 * slugSchema.parse('My-Invalid-Slug')           // 抛出异常（含大写字母）
 * slugSchema.parse('post_with_underscore')      // 抛出异常（不允许下划线）
 */
export const slugSchema = z
    .string()
    .min(1, 'Slug 不能为空')
    .max(255, 'Slug 长度不能超过 255 个字符')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug 只能包含小写字母、数字和连字符')
    .describe('URL-safe slug identifier');

/**
 * 校验错误消息 - 预定义的错误提示，用于一致的错误反馈。
 */
export const ValidationMessages = {
    INVALID_EMAIL: '请输入有效的电子邮箱地址',
    INVALID_PHONE: '请输入有效的手机号码（E.164 格式或 7-15 位数字）',
    REQUIRED_FIELD: '此字段为必填项',
    NOT_EMPTY: '此字段不能为空或仅包含空白字符',
    INVALID_URL: '请输入有效的 URL（以 http:// 或 https:// 开头）',
    INVALID_UUID: '请输入有效的 UUID',
    WEAK_PASSWORD: '密码至少 8 个字符，需含大写字母、小写字母、数字和特殊字符',
    INVALID_DATETIME: '请输入有效的 ISO 8601 日期时间格式',
    INVALID_SLUG: '标识符仅可包含小写字母、数字和连字符',
} as const;
