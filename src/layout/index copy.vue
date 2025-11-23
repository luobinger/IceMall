<template>
  <div class="common-layout">
    <el-container>
      <el-aside width="220px" class="aside-menu">
        <div class="logo">Amazon Admin</div>
        <el-menu
          router
          :default-active="$route.path"
          background-color="transparent"
          text-color="#fff"
          active-text-color="#ffd814"
        >
          <el-menu-item index="/home"><el-icon><HomeFilled /></el-icon><span>首页</span></el-menu-item>
          
          <template v-if="userStore.role === 'admin'">
             <el-menu-item index="/dashboard"><el-icon><DataLine /></el-icon><span>数据看板</span></el-menu-item>
             <el-sub-menu index="goods">
                <template #title><el-icon><Goods /></el-icon><span>商品管理</span></template>
                <el-menu-item index="/goods-manage">商品列表</el-menu-item>
                <el-menu-item index="/goods-add">新增商品</el-menu-item>
             </el-sub-menu>
             <el-menu-item index="/order-manage"><el-icon><List /></el-icon><span>订单管理</span></el-menu-item>
          </template>
          <template v-else>
             <el-menu-item index="/mall"><el-icon><Shop /></el-icon><span>在线商城</span></el-menu-item>
             <el-menu-item index="/cart"><el-icon><ShoppingCart /></el-icon><span>购物车</span></el-menu-item>
             <el-menu-item index="/my-orders"><el-icon><List /></el-icon><span>我的订单</span></el-menu-item>
             <el-menu-item index="/messages" class="messages-menu-item">
               <template #title>
                 <el-icon><ChatDotSquare /></el-icon>
                 <span>消息中心</span>
                 <el-badge v-if="unreadMessages > 0" :value="unreadMessages" class="message-badge" />
               </template>
             </el-menu-item>
             <el-menu-item index="/profile"><el-icon><User /></el-icon><span>个人中心</span></el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      
      <el-container>
        <el-header class="header">
            <div class="crumb">商城管理系统</div>
            <div class="user">
                <el-dropdown @command="handleCommand">
                    <span class="el-dropdown-link user-name">
                        <el-avatar :size="32" :src="userStore.userInfo.avatar" style="margin-right: 8px;" />
                        {{ userStore.userInfo.username }}<i class="el-icon-arrow-down"></i>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
                <LangSwitcher />
            </div>
        </el-header>
        <el-main>
            <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
<script setup lang="ts">
import { useUserStore } from '../store/user'
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'
import { User, ShoppingCart, ChatDotSquare } from '@element-plus/icons-vue'
import LangSwitcher from '../components/LangSwitcher.vue'

const userStore = useUserStore()
const router = useRouter()
const unreadMessages = ref(0)

// 获取未读消息数
const getUnreadMessages = () => {
  // 模拟未读消息数据（实际应从后端获取）
  const mockMessages = [
    { id: 1, read: false },
    { id: 2, read: false },
    { id: 3, read: false },
    { id: 4, read: true },
    { id: 5, read: true },
    { id: 6, read: true }
  ]
  unreadMessages.value = mockMessages.filter(m => !m.read).length
}

const handleCommand = (command: string) => {
    if (command === 'logout') {
        userStore.logout()
        router.push('/login')
    } else if (command === 'profile') {
        router.push('/profile')
    }
}

onMounted(() => {
  getUnreadMessages()
})
</script>
<style scoped lang="scss">
.common-layout {
    height: 100vh;
    width: 100%;
    overflow: hidden;
}

.el-container {
    height: 100vh;
    width: 100%;
}

.aside-menu {
    background-color: var(--amz-nav-bg);
    height: 100vh;
    overflow-y: auto;
    .logo { 
        height: 60px; 
        line-height: 60px; 
        text-align: center; 
        color: #fff; 
        font-weight: bold; 
        font-size: 20px; 
        border-bottom: 1px solid rgba(255,255,255,0.1); 
    }
}

.header {
    background: #fff; 
    border-bottom: 1px solid #ddd;
    display: flex; 
    justify-content: space-between; 
    align-items: center;
    padding: 0 20px;
    height: 60px;
    flex-shrink: 0;
}

.user {
    display: flex; 
    gap: 20px; 
    align-items: center;
}

.user-name {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
}

.el-menu { 
    border-right: none; 
}

:deep(.el-main) {
    background-color: var(--amz-bg-gray);
    padding: 20px;
    height: calc(100vh - 60px);
    overflow-y: auto;
    flex: 1;
}

.messages-menu-item {
    position: relative !important;

    :deep(.el-menu-item__container) {
        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
    }

    :deep(.el-menu-item__title) {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        line-height: 1;

        .el-icon {
            font-size: 18px;
            min-width: 18px;
        }

        span {
            flex: 1;
        }
    }
}

.message-badge {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;

    :deep(.el-badge__content) {
        background: linear-gradient(135deg, #f56c6c, #e64a5d);
        padding: 3px 8px;
        border-radius: 16px;
        font-size: 10px;
        font-weight: 700;
        line-height: 1;
        color: #fff;
        box-shadow: 
            0 2px 4px rgba(245, 108, 108, 0.3),
            inset 0 1px 2px rgba(255, 255, 255, 0.3),
            inset 0 -1px 2px rgba(0, 0, 0, 0.1);
        min-width: 24px;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    :deep(.el-badge__content:hover) {
        transform: scale(1.08);
        box-shadow: 
            0 4px 8px rgba(245, 108, 108, 0.4),
            inset 0 1px 2px rgba(255, 255, 255, 0.3),
            inset 0 -1px 2px rgba(0, 0, 0, 0.1);
    }
}
</style>