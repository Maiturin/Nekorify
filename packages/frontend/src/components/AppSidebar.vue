<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar';

import { AudioWaveform, BookOpen, Bot, Command, Frame, GalleryVerticalEnd, Map, PieChart, Settings2, SquareTerminal } from '@lucide/vue';
import NavMain from '@/components/NavMain.vue';
import NavProjects from '@/components/NavProjects.vue';
import NavUser from '@/components/NavUser.vue';
import TeamSwitcher from '@/components/TeamSwitcher.vue';

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar';

const props = withDefaults(defineProps<SidebarProps>(), {
    collapsible: 'icon',
});

// 示例数据。
const data = {
    user: {
        name: 'shadcn',
        email: 'm@example.com',
        avatar: '/avatars/shadcn.jpg',
    },
    teams: [
        {
            name: 'Acme Inc',
            logo: GalleryVerticalEnd,
            plan: '企业版',
        },
        {
            name: 'Acme Corp.',
            logo: AudioWaveform,
            plan: '初创版',
        },
        {
            name: 'Evil Corp.',
            logo: Command,
            plan: '免费版',
        },
    ],
    navMain: [
        {
            title: '实验场',
            url: '#',
            icon: SquareTerminal,
            isActive: true,
            items: [
                {
                    title: '历史记录',
                    url: '#',
                },
                {
                    title: '已收藏',
                    url: '#',
                },
                {
                    title: '设置',
                    url: '#',
                },
            ],
        },
        {
            title: '模型',
            url: '#',
            icon: Bot,
            items: [
                {
                    title: 'Genesis',
                    url: '#',
                },
                {
                    title: 'Explorer',
                    url: '#',
                },
                {
                    title: 'Quantum',
                    url: '#',
                },
            ],
        },
        {
            title: '文档',
            url: '#',
            icon: BookOpen,
            items: [
                {
                    title: '简介',
                    url: '#',
                },
                {
                    title: '快速开始',
                    url: '#',
                },
                {
                    title: '教程',
                    url: '#',
                },
                {
                    title: '更新日志',
                    url: '#',
                },
            ],
        },
        {
            title: '设置',
            url: '#',
            icon: Settings2,
            items: [
                {
                    title: '通用',
                    url: '#',
                },
                {
                    title: '团队',
                    url: '#',
                },
                {
                    title: '账单',
                    url: '#',
                },
                {
                    title: '限额',
                    url: '#',
                },
            ],
        },
    ],
    projects: [
        {
            name: '设计工程',
            url: '#',
            icon: Frame,
        },
        {
            name: '销售与市场',
            url: '#',
            icon: PieChart,
        },
        {
            name: '旅行',
            url: '#',
            icon: Map,
        },
    ],
};
</script>

<template>
    <Sidebar v-bind="props">
        <SidebarHeader>
            <TeamSwitcher :teams="data.teams" />
        </SidebarHeader>
        <SidebarContent>
            <!-- <NavMain :items="data.navMain" />
      <NavProjects :projects="data.projects" /> -->
        </SidebarContent>
        <SidebarFooter>
            <NavUser :user="data.user" />
        </SidebarFooter>
        <SidebarRail />
    </Sidebar>
</template>
