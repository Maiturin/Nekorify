<template>
    <div class="flex flex-col m-auto gap-4 p-4">
        <h1>实验场</h1>
        <div class="flex gap-4">
            <Input v-model="input1" placeholder="请输入内容……" />
            <Button @click="Alert(input1)">显示</Button>
        </div>
        <div class="flex gap-4">
            <Input v-model="input2" placeholder="请输入内容……" />
            <Button @click="Alert(input2)">显示</Button>
        </div>
        <div class="flex gap-4">
            <Input v-model="input3" placeholder="请输入内容……" />
            <Button @click="Alert(input3)">显示</Button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTab, useViewHistory } from '@/composables';
import { onMounted, onUnmounted, onActivated, onDeactivated } from 'vue';

const input1 = defineModel('input1', { default: '你好，世界！' });
const input2 = defineModel('input2', { default: '' });
const input3 = defineModel('input3', { default: '' });

function Alert(payload: any) {
    alert(payload);
}

const { activeTabId } = useTab();
const { getEntity } = useViewHistory();

onMounted(() => {
    console.log('组件 <WorkbenchPlayground> 已挂载');
});

onUnmounted(() => {
    console.log('组件 <WorkbenchPlayground> 已卸载');
});

onActivated(() => {
    console.log('组件 <WorkbenchPlayground> 已激活');
    console.log('当前标签页 ID：', activeTabId.value);
    const entry = getEntity(activeTabId);
    console.log('当前历史记录：', entry.value);
});

onDeactivated(() => {
    console.log('组件 <WorkbenchPlayground> 已停用');
    console.log('当前标签页 ID：', activeTabId.value);
    const entry = getEntity(activeTabId);
    console.log('当前历史记录：', entry.value);
});
</script>

<style scoped></style>
