import { UpdateUserProfileDto, PresignAvatarUploadDto } from './user.dto.js';
import { UserService } from './user.service.js';

import { ApiRoute } from '@/common/decorators/index.js';

import { Controller, Get, Patch, Post, Body, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { FastifyRequest } from 'fastify';

@Controller('users/me')
@ApiTags('用户模块')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('profile')
    @ApiRoute({
        auth: 'required',
        summary: '获取当前用户信息',
        description: '返回当前已认证用户的基本信息和账户详情。',
    })
    getUserProfile(@Req() req: FastifyRequest) {
        return this.userService.getUserProfile(req.jwtClaim!.sub);
    }

    @Patch('profile')
    @ApiRoute({
        auth: 'required',
        summary: '更新当前用户信息',
        description:
            '允许用户更新自己的基本信息，如昵称、头像等。传入 avatarId 时自动激活对应的 PENDING 文件记录并绑定为头像。',
    })
    updateUserProfile(@Req() req: FastifyRequest, @Body() body: UpdateUserProfileDto) {
        return this.userService.updateUserProfile(req.jwtClaim!.sub, body);
    }

    @Post('profile/avatar/presign')
    @ApiRoute({
        auth: 'required',
        summary: '获取头像上传预签名 URL',
        description:
            '生成 S3 预签名 PUT URL，客户端直接将头像文件上传到对象存储。' +
            '上传完成后调用 PATCH /users/me/profile 传入 avatarId 以确认激活。' +
            '预签名 URL 有效期 1 小时。',
    })
    presignAvatarUpload(@Req() req: FastifyRequest, @Body() dto: PresignAvatarUploadDto) {
        return this.userService.presignAvatarUpload(req.jwtClaim!.sub, dto);
    }
}

@Controller('users/:id')
@ApiTags('用户模块')
export class AdminUserController {
    constructor(private readonly userService: UserService) {}

    @Get('profile')
    @ApiRoute({
        auth: 'public',
        roles: ['ADMIN'],
        summary: '管理员获取用户公开信息',
        description: '根据用户 ID 获取该用户的公开信息，如昵称、头像等，不包含敏感数据。',
        deprecated: true,
    })
    getUserProfile(@Param('id') userId: string) {
        return this.userService.getUserProfile(userId);
    }

    @Patch('profile')
    @ApiRoute({
        auth: 'required',
        roles: ['ADMIN'],
        summary: '管理员更新用户信息',
        description: '允许用户更新自己的基本信息，如昵称、头像等。',
        deprecated: true,
    })
    updateUserProfile(@Param('id') userId: string, @Body() body: UpdateUserProfileDto) {
        return this.userService.updateUserProfile(userId, body);
    }
}
