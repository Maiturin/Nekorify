import { FileInvalidTypeException } from './strategy.exception.js';
import { RegisterStrategy } from './strategy.decorator.js';
import type { IFileStrategy, DomainConfig } from './strategy.interface.js';

import { FileDomain, FileVisibility, BucketType } from '@root/prisma/generated/enums.js';

const IMAGE_MAX_SIZE = 5 * 1024 * 1024; // 5MB

@RegisterStrategy()
export class ImageStrategy implements IFileStrategy {
    static readonly acceptDomain: FileDomain[] = [
        FileDomain.USER_PROFILE_IMAGE,
        FileDomain.USER_POST_IMAGE,
        FileDomain.USER_COMMENT_IMAGE,
        FileDomain.USER_TODO_IMAGE,
    ];

    private domainConfig = {
        [FileDomain.USER_PROFILE_IMAGE]: {
            files: {
                allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
                maxSize: IMAGE_MAX_SIZE,
            },
            bucketType: BucketType.PUBLIC,
            bucketKeyPrefix: 'images/profile/',
            visibility: FileVisibility.PUBLIC,
        },
        [FileDomain.USER_POST_IMAGE]: {
            files: {
                allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
                maxSize: IMAGE_MAX_SIZE,
            },
            bucketType: BucketType.PUBLIC,
            bucketKeyPrefix: 'images/post/',
            visibility: FileVisibility.PUBLIC,
        },
        [FileDomain.USER_COMMENT_IMAGE]: {
            files: {
                allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
                maxSize: IMAGE_MAX_SIZE,
            },
            bucketType: BucketType.PUBLIC,
            bucketKeyPrefix: 'images/comment/',
            visibility: FileVisibility.PUBLIC,
        },
        [FileDomain.USER_TODO_IMAGE]: {
            files: {
                allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
                maxSize: IMAGE_MAX_SIZE,
            },
            bucketType: BucketType.PUBLIC,
            bucketKeyPrefix: 'images/todo/',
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
        return ImageStrategy.acceptDomain;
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

        if (contentType && !config.files.allowedMime.includes(contentType)) {
            if (throwOnInvalid) {
                throw new FileInvalidTypeException({
                    message: `图片不支持 ${contentType} 类型，支持：${config.files.allowedMime.join(', ')}`,
                });
            }
            return false;
        }
        if (size && size > config.files.maxSize) {
            if (throwOnInvalid) {
                throw new FileInvalidTypeException({
                    message: `图片文件大小不能超过 ${config.files.maxSize} 字节`,
                });
            }
            return false;
        }
        return true;
    }
}
