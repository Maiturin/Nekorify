import { UserController, AdminUserController } from './user.controller.js';
import { FileModule } from '../file/file.module.js';
import { UserRepository } from './user.repository.js';
import { UserService } from './user.service.js';

import { Module } from '@nestjs/common';

@Module({
    imports: [FileModule],
    controllers: [UserController, AdminUserController],
    providers: [UserRepository, UserService],
})
export class UserModule {}
