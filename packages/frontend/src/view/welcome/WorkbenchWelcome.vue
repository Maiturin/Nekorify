<template>
    <div v-for="value in Array.from({ length: 100 })">欢迎使用 Nekorify。</div>
</template>

<script setup lang="ts">
import { onActivated, onDeactivated, onMounted, onUnmounted } from 'vue';

onMounted(() => {
    console.log('组件 <WorkbenchWelcome> 已挂载');
});

onUnmounted(() => {
    console.log('组件 <WorkbenchWelcome> 已卸载');
});

onActivated(() => {
    console.log('组件 <WorkbenchWelcome> 已激活');
});

onDeactivated(() => {
    console.log('组件 <WorkbenchWelcome> 已停用');
});
</script>

<style scoped></style>
