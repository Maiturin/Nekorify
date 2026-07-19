#!/usr/bin/env node

/**
 * 创建发布标签
 *
 * 用于自动发布工作流：
 * 1. 验证 package.json 版本
 * 2. 计算 tag 名称
 * 3. 创建 tag（不推送，由工作流推送）
 */

const { validatePackageVersion, setGitHubOutput, exec } = require('./version-utils.cjs');

function main() {
    const releaseBranch = process.argv[2];

    if (!releaseBranch) {
        console.error('❌ 错误：必须提供发布分支名称');
        console.error('用法：node scripts/create-release-tag.cjs <release-branch-name>');
        process.exit(1);
    }

    console.log('==========================================');
    console.log(`📦 发布分支：${releaseBranch}`);
    console.log('==========================================');

    try {
        // 1. 验证版本
        const validation = validatePackageVersion(releaseBranch);

        console.log(`📌 版本前缀：${validation.versionPrefix}`);
        console.log(`📦 期望版本：${validation.expected}`);
        console.log(`📦 实际版本：${validation.actual}`);

        // 设置验证结果输出
        setGitHubOutput('version_valid', validation.valid.toString());
        setGitHubOutput('expected_version', validation.expected);
        setGitHubOutput('actual_version', validation.actual);

        if (!validation.valid) {
            console.log('==========================================');
            console.log('❌ 版本校验失败');
            console.log(`   期望值：${validation.expected}`);
            console.log(`   实际值：${validation.actual}`);
            console.log('==========================================');
            process.exit(1);
        }

        console.log('✅ 版本校验通过');

        // 2. 生成 tag 名称
        const newTag = `v${validation.expected}`;
        const newVersion = validation.expected;

        console.log('==========================================');
        console.log(`🏷️  标签：${newTag}`);
        console.log(`📦 版本：${newVersion}`);
        console.log('==========================================');

        // 3. 创建 tag（带注释）
        exec(`git tag -a "${newTag}" -m "发布 ${newVersion}"`);
        console.log(`✅ 已创建标签 ${newTag}`);

        // 4. 设置输出
        setGitHubOutput('new_tag', newTag);
        setGitHubOutput('new_version', newVersion);

        console.log('==========================================');
        console.log('✅ 发布标签创建成功');
        console.log('==========================================');
        process.exit(0);
    } catch (error) {
        console.error('==========================================');
        console.error(`❌ 错误：${error.message}`);
        console.error('==========================================');

        setGitHubOutput('version_valid', 'false');
        setGitHubOutput('expected_version', '未知');
        setGitHubOutput('actual_version', '未知');
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };
