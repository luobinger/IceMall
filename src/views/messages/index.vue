<template>
  <div class="amazon-layout">
    <div class="messages-page">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h1>消息中心</h1>
          <nav class="breadcrumbs">
            <span>您的账户</span>
            <span class="separator">›</span>
            <span class="current">消息列表</span>
          </nav>
        </div>
        
        <!-- 头部简单统计 -->
        <div class="header-stats">
          <span>共 <strong>{{ messages.length }}</strong> 条消息</span>
          <span class="divider">|</span>
          <span :class="{ 'highlight-alert': unreadCount > 0 }">
            <strong>{{ unreadCount }}</strong> 条未读
          </span>
        </div>
      </div>

      <!-- 操作栏 / Tab切换 -->
      <div class="action-bar">
        <div class="left-tabs">
          <!-- 动态绑定 active 类，并绑定点击事件 -->
          <span 
            :class="['tab', { active: currentTab === 'all' }]"
            @click="currentTab = 'all'"
          >
            全部消息
          </span>
          <span 
            :class="['tab', { active: currentTab === 'unread' }]"
            @click="currentTab = 'unread'"
          >
            未读消息 ({{ unreadCount }})
          </span>
        </div>

        <div class="right-actions">
          <button 
            v-if="unreadCount > 0"
            class="amz-btn amz-btn-secondary" 
            @click="markAllAsRead"
          >
            全部标为已读
          </button>
          <button 
            v-if="messages.length > 0"
            class="amz-btn amz-btn-secondary" 
            @click="clearAllMessages"
          >
            清空列表
          </button>
        </div>
      </div>

      <!-- 消息列表区 -->
      <!-- 根据 filteredMessages 判断是否为空 -->
      <div v-if="filteredMessages.length === 0" class="empty-state">
        <el-empty :description="currentTab === 'unread' ? '暂无未读消息' : '暂无任何消息'" />
      </div>

      <div v-else class="messages-container">
        <!-- 循环遍历 filteredMessages -->
        <div 
          v-for="msg in filteredMessages" 
          :key="msg.id"
          :class="['amz-card', { 'is-unread': !msg.read }]"
          @click="markAsRead(msg.id)"
        >
          <!-- 未读指示条 (左侧蓝条) -->
          <div class="unread-strip" v-if="!msg.read"></div>

          <!-- 卡片头部 -->
          <div class="card-header">
            <div class="header-col left">
              <span class="info-label">{{ getMessageTypeText(msg.type) }}</span>
              <span class="info-date">{{ formatTime(msg.time) }}</span>
            </div>
            <div class="header-col right">
              <span v-if="!msg.read" class="badge-new">新消息</span>
              
              <!-- 下拉菜单：使用 .stop 阻止冒泡，防止触发外层的 markAsRead -->
              <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, msg.id)">
                <span class="el-dropdown-link actions-trigger" @click.stop>
                  管理 <el-icon class="el-icon--right"><arrow-down /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="read" v-if="!msg.read">标记已读</el-dropdown-item>
                    <el-dropdown-item command="delete">删除消息</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>

          <!-- 卡片主体内容 -->
          <div class="card-body">
            <div class="content-wrapper">
              <div class="icon-column">
                <div class="amz-icon-box">
                  <el-icon v-if="msg.type === 'price'" color="#B12704"><PriceTag /></el-icon>
                  <el-icon v-else-if="msg.type === 'restock'" color="#067D62"><SuccessFilled /></el-icon>
                  <el-icon v-else-if="msg.type === 'promotion'" color="#C45500"><Present /></el-icon>
                  <el-icon v-else color="#565959"><InfoFilled /></el-icon>
                </div>
              </div>
              
              <div class="text-column">
                <h3 class="msg-title">
                  {{ msg.title }}
                  <span v-if="msg.productName" class="product-link">
                    - {{ msg.productName }}
                  </span>
                </h3>
                <p class="msg-desc">{{ msg.content }}</p>
                
                <!-- 模拟的操作按钮 -->
                <div v-if="['price', 'promotion', 'restock'].includes(msg.type)" class="msg-cta">
                  <button class="amz-btn amz-btn-primary amz-btn-small" @click.stop="handleViewDetail">
                    查看详情
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  PriceTag, 
  SuccessFilled, 
  Present, 
  InfoFilled,
  ArrowDown
} from '@element-plus/icons-vue'

// 1. 状态定义
const messages = ref<any[]>([])
const currentTab = ref('all') // 'all' | 'unread'

// 2. 计算属性
const unreadCount = computed(() => messages.value.filter(msg => !msg.read).length)

// 核心修复：根据当前 Tab 过滤显示的列表
const filteredMessages = computed(() => {
  if (currentTab.value === 'unread') {
    return messages.value.filter(msg => !msg.read)
  }
  return messages.value
})

// 3. 辅助函数
const getMessageTypeText = (type: string) => {
  const typeMap: any = {
    price: '降价提醒',
    restock: '到货通知',
    promotion: '优惠推荐',
    info: '账户通知'
  }
  return typeMap[type] || '系统通知'
}

const formatTime = (time: Date) => {
  return time.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) + ' ' + time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// 4. 操作逻辑
const handleCommand = (command: string, id: number) => {
  if (command === 'read') markAsRead(id)
  if (command === 'delete') deleteMessage(id)
}

const handleViewDetail = () => {
  ElMessage.info('跳转到商 品详情页...' as any)
}

const markAsRead = (id: number) => {
  const msg = messages.value.find(m => m.id === id)
  if (msg && !msg.read) {
    msg.read = true
    ElMessage.success('已标记为已读' as any)
  }
}

const markAllAsRead = () => {
  messages.value.forEach(msg => msg.read = true)
  ElMessage.success('全部消息已标记为已读' as any)
  // 如果当前在未读页面，标记全部已读后，列表会自动清空，这是符合逻辑的
}

const deleteMessage = (id: number) => {
  messages.value = messages.value.filter(m => m.id !== id)
  ElMessage.success('消息已删除' as any)
}

const clearAllMessages = () => {
  ElMessageBox.confirm('确定要清空列表吗？此操作无法撤销。', '确认删除', {
    confirmButtonText: '清空',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    messages.value = []
    ElMessage.success('消息列表已清空' as any)
  }).catch(() => {})
}

// 5. 模拟数据加载
const loadMessages = () => {
  const mockMessages = [
    {
      id: 1,
      type: 'price',
      title: '降价提醒：您的心愿单商品',
      content: '您关注的 "Sony WH-1000XM5 无线降噪耳机" 当前价格已低于 ¥1999。',
      productName: 'Sony WH-1000XM5',
      time: new Date(Date.now() - 1000 * 60 * 5),
      read: false
    },
    {
      id: 2,
      type: 'restock',
      title: '到货通知',
      content: '您订阅的 "PlayStation 5 光驱版" 现已有货，库存有限，请尽快购买。',
      productName: 'PS5 Console',
      time: new Date(Date.now() - 1000 * 60 * 30),
      read: false
    },
    {
      id: 3,
      type: 'promotion',
      title: 'Prime 会员专享优惠',
      content: 'Kindle Paperwhite 电子书阅读器限时立减 100 元。',
      productName: 'Kindle Paperwhite',
      time: new Date(Date.now() - 1000 * 60 * 120),
      read: false
    },
    {
      id: 4,
      type: 'info',
      title: '订单已发货',
      content: '您的订单 #123-4567890-1234567 已发货，预计明日送达。',
      productName: '',
      time: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true
    },
    {
      id: 5,
      type: 'promotion',
      title: '账户安全提醒',
      content: '我们需要验证您的登录设备，请查看邮件并完成验证。',
      productName: '',
      time: new Date(Date.now() - 1000 * 60 * 60 * 24),
      read: true
    }
  ]
  messages.value = mockMessages
}

onMounted(() => {
  loadMessages()
})
</script>

<style scoped lang="scss">
/* 亚马逊风格变量定义 */
$amz-bg: #EAEDED;
$amz-white: #FFFFFF;
$amz-text-primary: #0F1111;
$amz-text-secondary: #565959;
$amz-link: #007185;
$amz-link-hover: #C7511F;
$amz-border: #D5D9D9;
$amz-btn-primary-bg: #FFD814;
$amz-btn-primary-border: #FCD200;
$amz-btn-secondary-bg: #FFF;

.amazon-layout {
  background-color: $amz-bg;
  min-height: 100vh;
  padding-bottom: 40px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.messages-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 14px 18px;

  /* 头部区域 */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 16px;

    .header-left {
      h1 {
        font-size: 28px;
        font-weight: 400;
        color: $amz-text-primary;
        margin: 0 0 4px 0;
      }

      .breadcrumbs {
        font-size: 12px;
        color: $amz-text-secondary;
        
        .separator {
          margin: 0 4px;
        }
        
        .current {
          color: $amz-link-hover;
        }
      }
    }

    .header-stats {
      font-size: 13px;
      color: $amz-text-secondary;
      
      .divider {
        margin: 0 8px;
        color: #ccc;
      }
      
      .highlight-alert {
        color: #B12704;
      }
    }
  }

  /* 操作栏/Tab栏 */
  .action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    border-bottom: 1px solid #ddd;
    padding-bottom: 0; 

    .left-tabs {
      display: flex;
      gap: 24px;
      
      .tab {
        font-size: 14px;
        font-weight: 700;
        color: $amz-text-secondary;
        cursor: pointer;
        padding-bottom: 8px;
        position: relative;
        transition: color 0.2s;

        &.active {
          color: $amz-text-primary;
          border-bottom: 3px solid #E47911; /* 亚马逊橙色下划线 */
          z-index: 1;
        }

        &:hover:not(.active) {
          color: $amz-link-hover;
          text-decoration: underline;
        }
      }
    }

    .right-actions {
      display: flex;
      gap: 8px;
      padding-bottom: 8px;
    }
  }

  /* 按钮通用样式 */
  .amz-btn {
    height: 29px;
    padding: 0 10px;
    border-radius: 7px;
    font-size: 13px;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(15,17,17,.15);
    border: 1px solid;
    transition: all 0.2s;

    &.amz-btn-primary {
      background-color: $amz-btn-primary-bg;
      border-color: $amz-btn-primary-border;
      color: $amz-text-primary;

      &:hover {
        background-color: #F7CA00;
      }
    }

    &.amz-btn-secondary {
      background-color: $amz-btn-secondary-bg;
      border-color: $amz-border;
      color: $amz-text-primary;

      &:hover {
        background-color: #F7FAFA;
        border-color: #D5D9D9;
      }
    }

    &.amz-btn-small {
      height: 24px;
      font-size: 12px;
      padding: 0 8px;
      box-shadow: none;
    }
  }

  /* 消息列表容器 */
  .messages-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* 亚马逊风格卡片 */
  .amz-card {
    background: $amz-white;
    border: 1px solid $amz-border;
    border-radius: 8px;
    position: relative;
    overflow: hidden;
    transition: all 0.2s ease;
    cursor: pointer;

    /* 点击按压效果 */
    &:active {
      background-color: #fafafa;
      transform: scale(0.998);
    }

    /* Hover 效果 */
    &:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      border-color: #007185; /* Hover时变蓝框 */
      
      .msg-title {
        color: $amz-link-hover !important;
        text-decoration: underline;
      }
    }

    /* 未读状态样式 */
    &.is-unread {
      background-color: #F0F4F8; /* 浅蓝灰色背景 */
      
      /* 左侧指示条 */
      .unread-strip {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 6px;
        background-color: #007185; /* 亚马逊蓝条 */
      }

      .card-header {
        background-color: transparent;
      }
      
      /* 未读时标题加粗 */
      .msg-title {
        font-weight: 700 !important;
        color: #000 !important;
      }
    }

    /* 已读状态 */
    &:not(.is-unread) {
      .msg-title {
        font-weight: 400;
        color: $amz-link;
      }
    }

    /* 卡片头部 */
    .card-header {
      padding: 10px 16px;
      background-color: #FFF;
      border-bottom: 1px solid #F0F2F2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: $amz-text-secondary;

      .header-col {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .info-label {
        text-transform: uppercase;
        font-size: 11px;
      }

      .badge-new {
        color: #C45500;
        font-weight: 700;
        text-transform: uppercase;
        font-size: 11px;
      }

      .actions-trigger {
        color: $amz-link;
        cursor: pointer;
        display: flex;
        align-items: center;
        &:hover {
          color: $amz-link-hover;
          text-decoration: underline;
        }
      }
    }

    /* 卡片主体 */
    .card-body {
      padding: 14px 16px;

      .content-wrapper {
        display: flex;
        gap: 16px;

        .icon-column {
          flex-shrink: 0;
          .amz-icon-box {
            width: 50px;
            height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
          }
        }

        .text-column {
          flex: 1;

          .msg-title {
            font-size: 16px;
            margin: 0 0 4px 0;
            line-height: 1.3;
            transition: color 0.2s;
            
            .product-link {
              color: $amz-text-secondary;
              font-size: 14px;
              font-weight: 400;
              text-decoration: none;
            }
          }

          .msg-desc {
            font-size: 14px;
            color: $amz-text-primary;
            margin: 0 0 8px 0;
            line-height: 1.5;
          }

          .msg-cta {
            margin-top: 8px;
          }
        }
      }
    }
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .messages-page {
    padding: 10px;
    
    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
    
    .action-bar {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      
      .right-actions {
        width: 100%;
        justify-content: space-between;
        .amz-btn { flex: 1; }
      }
    }
  }
}
</style>