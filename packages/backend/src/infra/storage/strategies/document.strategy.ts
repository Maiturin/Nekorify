import { FileInvalidTypeException } from './strategy.exception.js';
import { RegisterStrategy } from './strategy.decorator.js';
import type { IFileStrategy, DomainConfig } from './strategy.interface.js';

import { FileDomain, FileVisibility, BucketType } from '@root/prisma/generated/enums.js';

const DOCUMENT_MAX_SIZE = 50 * 1024 * 1024; // 50MB

const ALLOWED_DOCUMENT_MIME = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
] as const;

@RegisterStrategy()
export class DocumentStrategy implements IFileStrategy {
    static readonly acceptDomain: FileDomain[] = [
        FileDomain.USER_POST_DOCUMENT,
        FileDomain.USER_TODO_DOCUMENT,
    ];

    private domainConfig = {
        [FileDomain.USER_POST_DOCUMENT]: {
            files: {
                allowedMime: ALLOWED_DOCUMENT_MIME,
                maxSize: DOCUMENT_MAX_SIZE,
            },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'documents/post/',
            visibility: FileVisibility.PRIVATE,
        },
        [FileDomain.USER_TODO_DOCUMENT]: {
            files: {
                allowedMime: ALLOWED_DOCUMENT_MIME,
                maxSize: DOCUMENT_MAX_SIZE,
            },
            bucketType: BucketType.PRIVATE,
            bucketKeyPrefix: 'documents/todo/',
            visibility: FileVisibility.PRIVATE,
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
        return DocumentStrategy.acceptDomain;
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
                    message: `文档不支持 ${contentType} 类型，支持：${config.files.allowedMime.join(', ')}`,
                });
            }
            return false;
        }
        if (size && size > config.files.maxSize) {
            if (throwOnInvalid) {
                throw new FileInvalidTypeException({
                    message: `文档文件大小不能超过 ${config.files.maxSize} 字节`,
                });
            }
            return false;
        }
        return true;
    }
}
