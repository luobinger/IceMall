<template>
  <div class="common-layout">
    <el-container>
      <!-- 侧边栏 -->
      <el-aside width="240px" class="aside-menu">
        <div class="logo-wrapper">
          <span class="logo-text">Amazon</span>
          <span class="logo-sub">Admin</span>
          <div class="logo-smile"></div>
        </div>
        
        <el-menu
          :default-active="getActiveMenu()"
          :unique-opened="true"
          background-color="transparent"
          text-color="#cbd5e1"
          active-text-color="#ffffff"
          class="custom-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="/home">
            <el-icon><HomeFilled /></el-icon><span>首页</span>
          </el-menu-item>
          
          <template v-if="userStore.role === 'admin'">
             <el-menu-item index="/dashboard">
               <el-icon><DataLine /></el-icon><span>数据看板</span>
             </el-menu-item>
             <el-sub-menu :index="getGoodsMenuIndex()">
                <template #title>
                  <el-icon><Goods /></el-icon><span>商品管理</span>
                </template>
                <el-menu-item index="/goods-manage">商品列表</el-menu-item>
                <el-menu-item index="/goods-add">新增商品</el-menu-item>
             </el-sub-menu>
             <el-menu-item index="/order-manage">
               <el-icon><List /></el-icon><span>订单管理</span>
             </el-menu-item>
          </template>
          <template v-else>
             <el-menu-item index="/mall">
               <el-icon><Shop /></el-icon><span>在线商城</span>
             </el-menu-item>
             <el-menu-item index="/cart">
               <el-icon><ShoppingCart /></el-icon><span>购物车</span>
             </el-menu-item>
             <el-menu-item index="/my-orders">
               <el-icon><List /></el-icon><span>我的订单</span>
             </el-menu-item>
             
             <!-- 消息菜单项 -->
             <el-menu-item index="/messages" class="messages-menu-item">
               <template #title>
                 <div class="menu-flex">
                   <el-icon><ChatDotSquare /></el-icon>
                   <span>消息中心</span>
                   <div v-if="unreadMessages > 0" class="badge-pill">
                     {{ unreadMessages > 99 ? '99+' : unreadMessages }}
                   </div>
                 </div>
               </template>
             </el-menu-item>
             
             <el-menu-item index="/profile">
               <el-icon><User /></el-icon><span>个人中心</span>
             </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      
      <!-- 主体内容 -->
      <el-container class="main-wrapper">
        <el-header class="header">
            <div class="header-left">
              <div class="crumb-title">商城管理控制台</div>
            </div>
            <div class="header-right">
                <LangSwitcher />
                <div class="divider-v"></div>
                <el-dropdown @command="handleCommand" trigger="click">
                    <div class="user-profile">
                        <el-avatar :size="36" :src="userStore.userInfo.avatar" class="user-avatar" />
                        <div class="user-info">
                          <span class="name">{{ userStore.userInfo.username }}</span>
                          <span class="role">{{ userStore.role === 'admin' ? '管理员' : '用户' }}</span>
                        </div>
                        <el-icon class="arrow-icon"><ArrowDown /></el-icon>
                    </div>
                    <template #dropdown>
                        <el-dropdown-menu class="custom-dropdown">
                            <el-dropdown-item command="profile"><el-icon><User /></el-icon>个人中心</el-dropdown-item>
                            <el-dropdown-item command="logout" divided><el-icon><SwitchButton /></el-icon>退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </el-header>
        
        <el-main>
            <!-- 路由过渡动画 -->
            <router-view v-slot="{ Component }">
              <transition name="fade-transform" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '../store/user'
import { useRouter } from 'vue-router'
import { ref, onMounted, watch } from 'vue'
import { 
  User, ShoppingCart, ChatDotSquare, HomeFilled, 
  DataLine, Goods, List, Shop, ArrowDown, SwitchButton 
} from '@element-plus/icons-vue'
import LangSwitcher from '../components/LangSwitcher.vue'

const userStore = useUserStore()
const router = useRouter()
const unreadMessages = ref(0)

const getUnreadMessages = () => {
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

// 获取当前激活的菜单项
const getActiveMenu = () => {
  const path = router.currentRoute.value.path
  // 商品管理相关页面
  if (path.includes('/goods-manage') || path.includes('/goods-add') || path.includes('/goods-edit')) {
    return path
  }
  // 其他页面直接返回路径
  return path
}

// 处理菜单项选择
const handleMenuSelect = (index: string) => {
  router.push(index)
}

// 根据当前路由判断是否是商品管理相关页面（用于子菜单展开）
const getGoodsMenuIndex = () => {
  const path = router.currentRoute.value.path
  if (path.includes('/goods-manage') || path.includes('/goods-add') || path.includes('/goods-edit')) {
    return path
  }
  return 'goods'
}

onMounted(() => {
  getUnreadMessages()
})

// 监听路由变化，实时更新菜单激活状态
watch(() => router.currentRoute.value.path, () => {
  // 菜单会自动根据 getActiveMenu() 的返回值重新计算激活状态
})
</script>

<style scoped lang="scss">
/* 定义风格变量 */
$amz-dark: #232f3e;
$amz-dark-light: #37475a;
$amz-orange: #ff9900;
$amz-bg: #eaeded;
$text-white: #ffffff;
$text-gray: #cbd5e1;

.common-layout {
    height: 100vh;
    width: 100%;
    overflow: hidden;
    background-color: $amz-bg;
}

.el-container {
    height: 100%;
}

/* 侧边栏样式 */
.aside-menu {
    background: linear-gradient(180deg, $amz-dark 0%, #131921 100%);
    height: 100vh;
    overflow-y: auto;
    box-shadow: 2px 0 10px rgba(0,0,0,0.1);
    transition: width 0.3s;
    z-index: 10;
    display: flex;
    flex-direction: column;

    .logo-wrapper {
        height: 70px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        border-bottom: 1px solid rgba(255,255,255,0.05);
        margin-bottom: 10px;
        
        .logo-text {
            font-size: 22px;
            font-weight: 700;
            color: $text-white;
            letter-spacing: 0.5px;
        }
        
        .logo-sub {
            font-size: 10px;
            color: $amz-orange;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-top: -2px;
        }

        /* 模拟亚马逊的笑脸箭头 */
        .logo-smile {
            position: absolute;
            bottom: 15px;
            left: 50%;
            transform: translateX(-50%);
            width: 40px;
            height: 20px;
            border-bottom: 2px solid $amz-orange;
            border-radius: 50%;
            opacity: 0.8;
        }
    }

    .custom-menu {
        border-right: none;
        flex: 1;

        /* 菜单项基础样式 */
        :deep(.el-menu-item), :deep(.el-sub-menu__title) {
            height: 50px;
            line-height: 50px;
            margin: 4px 12px;
            border-radius: 6px;
            font-size: 14px;
            
            &:hover {
                background-color: rgba(255,255,255,0.08) !important;
                color: $text-white !important;
            }
            
            .el-icon {
                font-size: 18px;
                margin-right: 10px;
            }
        }

        /* 选中状态 */
        :deep(.el-menu-item.is-active) {
            background-color: $amz-dark-light !important;
            color: $text-white !important;
            font-weight: 600;
            position: relative;
            border: 1px solid rgba(255, 255, 255, 0.1);
            
            /* 左侧橙色指示条 */
            &::before {
                content: '';
                position: absolute;
                left: -12px;
                top: 50%;
                transform: translateY(-50%);
                height: 24px;
                width: 4px;
                background-color: $amz-orange;
                border-radius: 0 4px 4px 0;
            }
        }
    }
}

/* 主体区域 */
.main-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    background-color: $amz-bg;
}

/* 头部样式 */
.header {
    background: #fff;
    border-bottom: 1px solid #d5d9d9;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 24px;
    height: 64px;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(0,0,0,0.02);
    z-index: 9;

    .crumb-title {
        font-size: 18px;
        font-weight: 600;
        color: #0f1111;
        position: relative;
        padding-left: 12px;
        
        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 4px;
            height: 16px;
            background: $amz-orange;
            border-radius: 2px;
        }
    }

    .header-right {
        display: flex;
        align-items: center;
        gap: 16px;

        .divider-v {
            width: 1px;
            height: 20px;
            background: #e2e8f0;
        }

        .user-profile {
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            padding: 4px 8px;
            border-radius: 8px;
            transition: background 0.2s;

            &:hover {
                background: #f3f4f6;
            }

            .user-avatar {
                border: 2px solid #fff;
                box-shadow: 0 2px 6px rgba(0,0,0,0.1);
            }

            .user-info {
                display: flex;
                flex-direction: column;
                line-height: 1.2;
                
                .name {
                    font-size: 14px;
                    font-weight: 600;
                    color: #0f1111;
                }
                .role {
                    font-size: 11px;
                    color: #565959;
                }
            }

            .arrow-icon {
                font-size: 12px;
                color: #565959;
            }
        }
    }
}

/* 主内容区 */
.el-main {
    padding: 24px;
    overflow-y: auto;
    /* 统一背景色，配合亚马逊风格 */
    background-color: $amz-bg; 
    
    &::-webkit-scrollbar {
        width: 6px;
        height: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: #ccc;
        border-radius: 3px;
    }
    &::-webkit-scrollbar-track {
        background: transparent;
    }
}

/* 消息中心徽标样式优化 */
.menu-flex {
    display: flex;
    align-items: center;
    width: 100%;
    
    .badge-pill {
        margin-left: auto;
        background: linear-gradient(135deg, #ff9900, #ff6600);
        color: #fff;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 10px;
        line-height: 14px;
        box-shadow: 0 2px 4px rgba(255, 153, 0, 0.3);
        animation: pulse 2s infinite;
    }
}

/* 路由切换动画 */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s ease;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(10px);
}

@keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(255, 153, 0, 0.4); }
    70% { box-shadow: 0 0 0 6px rgba(255, 153, 0, 0); }
    100% { box-shadow: 0 0 0 0 rgba(255, 153, 0, 0); }
}
</style>