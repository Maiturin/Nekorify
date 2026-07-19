import { FileInvalidTypeException } from './strategy.exception.js';
import { RegisterStrategy } from './strategy.decorator.js';
import type { IFileStrategy, DomainConfig } from './strategy.interface.js';

import { FileDomain, FileVisibility, BucketType } from '@root/prisma/generated/enums.js';

const VIDEO_MAX_SIZE = 500 * 1024 * 1024; // 500MB
const ATTACHMENT_MAX_SIZE = 50 * 1024 * 1024; // 50MB

const ALLOWED_VIDEO_MIME = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-msvideo',
] as const;

const ALLOWED_ATTACHMENT_MIME = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-msvideo',
    'application/zip',
    'application/x-rar-compressed',
    'application/octet-stream',
] as const;

@RegisterStrategy()
export class VideoStrategy implements IFileStrategy {
    static readonly acceptDomain: FileDomain[] = [
        FileDomain.USER_COMMENT_VIDEO,
        FileDomain.USER_POST_VIDEO,
        FileDomain.USER_POST_ATTACHMENT,
        FileDomain.USER_TODO_ATTACHMENT,
        FileDomain.USER_TODO_VIDEO,
    ];

    private domainConfig = {
        [FileDomain.USER_COMMENT_VIDEO]: {
            files: { allowedMime: ALLOWED_VIDEO_MIME, maxSize: VIDEO_MAX_SIZE },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'videos/comment/',
            visibility: FileVisibility.PUBLIC,
        },
        [FileDomain.USER_POST_VIDEO]: {
            files: { allowedMime: ALLOWED_VIDEO_MIME, maxSize: VIDEO_MAX_SIZE },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'videos/post/',
            visibility: FileVisibility.PUBLIC,
        },
        [FileDomain.USER_POST_ATTACHMENT]: {
            files: { allowedMime: ALLOWED_ATTACHMENT_MIME, maxSize: ATTACHMENT_MAX_SIZE },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'attachments/post/',
            visibility: FileVisibility.PRIVATE,
        },
        [FileDomain.USER_TODO_ATTACHMENT]: {
            files: { allowedMime: ALLOWED_ATTACHMENT_MIME, maxSize: ATTACHMENT_MAX_SIZE },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'attachments/todo/',
            visibility: FileVisibility.PRIVATE,
        },
        [FileDomain.USER_TODO_VIDEO]: {
            files: { allowedMime: ALLOWED_VIDEO_MIME, maxSize: VIDEO_MAX_SIZE },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'videos/todo/',
            visibility: FileVisibility.PUBLIC,
        },
    } satisfies DomainConfig;

    readonly bucketType: BucketType;
    readonly bucketKeyPrefix: string;
    readonly visibility: FileVisibility;

    constructor(readonly domain: keyof typeof this.domainConfig) {
        this.bucketType = this.domainConfig[domain].bucketType;
        this.bucketKeyPrefix = this.domainConfig[domain].bucketKeyPrefix;
        this.visibility = this.domainConfig[domain].visibility;
    }

    listDomains(): string[] {
        return VideoStrategy.acceptDomain;
    }

    resolveKey(fileId: string): string {
        return this.bucketKeyPrefix + fileId;
    }

    validate(
        dto: { contentType?: string; size?: number },
        options?: { throwOnInvalid?: boolean }
    ): boolean {
        const config = this.domainConfig[this.domain];
        const { contentType, size } = dto;
        const { throwOnInvalid = true } = options ?? {};

        if (contentType && !(config.files.allowedMime as readonly string[]).includes(contentType)) {
            if (throwOnInvalid) {
                throw new FileInvalidTypeException({
                    message: `不支持 ${contentType} 类型，支持：${config.files.allowedMime.join(', ')}`,
                });
            }
            return false;
        }
        if (size && size > config.files.maxSize) {
            if (throwOnInvalid) {
                throw new FileInvalidTypeException({
                    message: `文件大小不能超过 ${config.files.maxSize} 字节`,
                });
            }
            return false;
        }
        return true;
    }
}
