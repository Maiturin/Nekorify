import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

// TODO: 平台管理员权限的全局文件信息接口
//   - GET    /files           分页查询所有文件记录（支持按 domain/status/userId 过滤）
//   - GET    /files/:fileId   查看单个文件元数据
//   - DELETE /files/:fileId   管理员强制删除（S3 对象 + DB 记录）
//   权限要求：UserRole.ADMIN

@Controller('files')
@ApiTags('文件模块')
export class FileController {
    // 路由待实现，见文件顶部 TODO 注释
}
