import { UpdateUserProfileDto, PresignAvatarUploadDto } from './user.dto.js';
import { UserAvatarFileNotFoundException } from './user.exception.js';
import { FileRepository } from '../file/file.repository.js';
import { UserRepository } from './user.repository.js';

import { Logger } from '@/common/services/logger.service.js';

import { DatabaseService, StorageService, StrategyRegistry } from '@/infra/index.js';

import { FileDomain } from '@root/prisma/generated/enums.js';
import { v7 as uuidv7 } from 'uuid';

import { Injectable } from '@nestjs/common';
import { Cache } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';

const AVATAR_PRESIGN_EXPIRES = 3600; // 1小时

@Injectable()
export class UserService {
    private readonly logger = new Logger(UserService.name);

    constructor(
        private readonly cacheManager: Cache,
        private readonly configService: ConfigService,
        private readonly db: DatabaseService,
        private readonly fileRepo: FileRepository,
        private readonly userRepo: UserRepository,
        private readonly storageService: StorageService,
        private readonly strategyRegistry: StrategyRegistry
    ) {}

    getUserProfile(userId: string) {
        this.logger.debug(`正在获取用户 ${userId} 的资料`);
        return this.userRepo.getUserById(userId);
    }

    async updateUserProfile(userId: string, dto: UpdateUserProfileDto) {
        this.logger.debug(`正在更新用户 ${userId} 的资料，数据：${JSON.stringify(dto)}`);
        if (!dto.avatarId) return this.userRepo.updateUserProfile(userId, dto);
        const avatarId = dto.avatarId;
        return this.db.$transaction(async (tx) => {
            const record = await this.fileRepo.findById(avatarId, tx);
            if (!record || record.status === 'DELETED') {
                this.logger.warn(`用户 ${userId} 的头像 ID ${avatarId} 无效`);
                throw new UserAvatarFileNotFoundException();
            }
            if (record.status === 'PENDING') {
                await this.fileRepo.updateStatus(avatarId, 'ACTIVE', undefined, tx);
            }
            return this.userRepo.updateUserProfile(userId, dto, tx);
        });
    }

    /**
     * 为当前用户头像申请 S3 预签名上传 URL（PUT）。
     *
     * 流程：
     * 1. 通过 ImageStrategy 验证 contentType / fileSize
     * 2. 创建 PENDING 状态的 File 记录
     * 3. 生成 S3 预签名 PUT URL
     *
     * 客户端拿到 uploadUrl 后直传 S3，完成后调用
     * `PATCH /users/me/profile { avatarId }` 确认激活。
     */
    async presignAvatarUpload(
        userId: string,
        dto: PresignAvatarUploadDto
    ): Promise<{ fileId: string; uploadUrl: string; expiresIn: number }> {
        const strategy = this.strategyRegistry.resolve(FileDomain.USER_PROFILE_IMAGE);
        strategy.validate({ contentType: dto.contentType, size: dto.fileSize });

        const fileId = uuidv7();
        const bucketKey = strategy.resolveKey(fileId);
        // Prisma BucketType (PUBLIC/PRIVATE) → StorageService BucketType (public/private)
        const storageBucketType = strategy.bucketType.toLowerCase() as 'public' | 'private';
        const bucketName = this.storageService.resolveBucket(storageBucketType);

        const uploadUrl = await this.storageService.getUploadUrl(
            storageBucketType,
            bucketKey,
            dto.contentType,
            AVATAR_PRESIGN_EXPIRES
        );

        await this.fileRepo.create({
            id: fileId,
            userId,
            domain: FileDomain.USER_PROFILE_IMAGE,
            bucket: bucketName,
            bucketType: strategy.bucketType,
            bucketKey,
            visibility: strategy.visibility,
            filename: dto.filename ?? `avatar_${fileId}`,
            mimeType: dto.contentType,
            status: 'PENDING',
            size: dto.fileSize,
        });

        this.logger.debug(`已为用户 ${userId} 创建头像预签名，fileId=${fileId}`);
        return { fileId, uploadUrl, expiresIn: AVATAR_PRESIGN_EXPIRES };
    }
}
