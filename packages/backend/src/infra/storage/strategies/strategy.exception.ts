import { RegisterException } from '@/common/exceptions/exception-registry.js';
import { ClientException } from '@/common/exceptions/app.exception.js';

export const StrategyExceptionCode = {
    INVALID_FILE_TYPE: 'FILE_INVALID_TYPE',
    INVALID_DOMAIN: 'FILE_INVALID_DOMAIN',
} as const;

export abstract class StrategyException extends ClientException {}

@RegisterException({
    code: StrategyExceptionCode.INVALID_FILE_TYPE,
    statusCode: 422,
    message: '不支持的文件类型',
    description: '上传文件的 MIME 类型与所选领域（domain）不匹配，请确认文件类型后重新上传',
    retryable: false,
    logLevel: 'info',
    causes: ['文件 MIME 类型不在该领域的允许列表内'],
    hint: '查看该领域（domain）支持的文件类型列表，更换符合要求的文件后重试',
})
export class FileInvalidTypeException extends StrategyException {}

@RegisterException({
    code: StrategyExceptionCode.INVALID_DOMAIN,
    statusCode: 400,
    message: '无效的文件领域',
    description: '提供的文件领域（domain）不在系统支持的范围内',
    retryable: false,
    logLevel: 'info',
    causes: ['domain 参数不在支持范围内'],
    hint: '使用合法的 domain 值',
})
export class FileInvalidDomainException extends StrategyException {}
