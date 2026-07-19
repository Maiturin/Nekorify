import { FileController } from './file.controller.js';
import { FileRepository } from './file.repository.js';

import { StrategyRegistry } from '@/infra/storage/strategies/index.js';

import { Module } from '@nestjs/common';

@Module({
    controllers: [FileController],
    providers: [StrategyRegistry, FileRepository],
    exports: [FileRepository, StrategyRegistry],
})
export class FileModule {}
