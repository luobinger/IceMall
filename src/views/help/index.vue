<template>
  <div class="help-page">
    <!-- 顶部搜索 Hero 区域 -->
    <div class="help-hero">
      <h2>您好，我们要如何为您提供帮助？</h2>
      <div class="search-container">
        <el-input
          v-model="keyword"
          placeholder="搜索帮助库..."
          class="help-search-input"
          size="large"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>

    <div class="help-container">
      <!-- 快捷服务入口 -->
      <div class="quick-actions">
        <div class="action-card" v-for="action in quickActions" :key="action.title">
          <div class="icon-box">
            <el-icon><component :is="action.icon" /></el-icon>
          </div>
          <span class="action-title">{{ action.title }}</span>
        </div>
      </div>

      <h3 class="section-title">浏览帮助主题</h3>
      
      <!-- 主题分类网格 -->
      <div class="topics-grid">
        <div class="topic-card" v-for="section in helpSections" :key="section.title">
          <div class="card-header">
            <h4>{{ section.title }}</h4>
          </div>
          <ul class="link-list">
            <li v-for="item in section.items" :key="item.title">
              <a href="#" @click.prevent="handleLinkClick(item)">{{ item.title }}</a>
            </li>
          </ul>
          <div class="card-footer">
            <a href="#" class="more-link">查看更多 <el-icon><ArrowRight /></el-icon></a>
          </div>
        </div>
      </div>

      <!-- 底部联系 -->
      <div class="contact-section">
        <h3>还需要更多帮助？</h3>
        <div class="contact-options">
          <el-button class="contact-btn" size="large">
            <el-icon><Service /></el-icon> 在线客服
          </el-button>
          <el-button class="contact-btn" size="large">
            <el-icon><Phone /></el-icon> 电话联系
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { 
  Search, Box, RefreshLeft, CreditCard, 
  User, ArrowRight, Service, Phone 
} from '@element-plus/icons-vue'

const keyword = ref('')

const quickActions = [
  { title: '配送包裹', icon: Box },
  { title: '退货与退款', icon: RefreshLeft },
  { title: '付款设置', icon: CreditCard },
  { title: '账户安全', icon: User },
]

const helpSections = ref([
  {
    title: '配送与追踪',
    items: [
      { title: '追踪您的包裹' },
      { title: '查找丢失的包裹' },
      { title: '配送费率与时间' },
      { title: 'Prime 配送权益' }
    ]
  },
  {
    title: '退货与退款',
    items: [
      { title: '退换货政策' },
      { title: '如何退回商品' },
      { title: '查询退款状态' },
      { title: '换货流程说明' }
    ]
  },
  {
    title: '支付与礼品卡',
    items: [
      { title: '管理支付方式' },
      { title: '兑换礼品卡' },
      { title: '查看交易记录' },
      { title: '发票下载指南' }
    ]
  },
  {
    title: '账户与设置',
    items: [
      { title: '更改账户设置' },
      { title: '重置密码' },
      { title: '管理地址簿' },
      { title: '关闭您的账户' }
    ]
  },
  {
    title: '安全与隐私',
    items: [
      { title: '识别钓鱼邮件' },
      { title: '隐私声明' },
      { title: '报告可疑活动' },
      { title: '双重验证设置' }
    ]
  },
  {
    title: '会员服务',
    items: [
      { title: 'Prime 会员权益' },
      { title: '终止会员资格' },
      { title: '会员费用说明' },
      { title: '家庭共享设置' }
    ]
  }
])

const handleLinkClick = (item: any) => {
  console.log('Navigate to:', item.title)
}
</script>

<style scoped lang="scss">
$amz-blue: #007185;
$amz-dark: #232f3e;
$amz-orange: #c45500;
$text-main: #111;
$bg-color: #f4f7fc;

.help-page {
  min-height: 100vh;
  background-color: $bg-color;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

/* Hero 区域 */
.help-hero {
  background: linear-gradient(to right, $amz-dark, #37475a);
  padding: 40px 20px 60px;
  text-align: center;
  color: #fff;

  h2 {
    margin: 0 0 24px;
    font-weight: 400;
    font-size: 28px;
  }

  .search-container {
    max-width: 600px;
    margin: 0 auto;
    
    :deep(.help-search-input) {
      .el-input__wrapper {
        border-radius: 4px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.2);
        padding-left: 10px;
      }
      .el-input__inner {
        height: 44px;
        font-size: 16px;
      }
      .el-icon {
        font-size: 20px;
        color: #555;
      }
    }
  }
}

.help-container {
  max-width: 1000px;
  margin: -30px auto 40px;
  padding: 0 20px;
  position: relative;
  z-index: 2;
}

/* 快捷操作卡片 */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 40px;

  .action-card {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid transparent;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.15);
      border-color: #ddd;
      
      .icon-box {
        color: $amz-orange;
        background: #fff3e0;
      }
    }

    .icon-box {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: #f2f4f8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: $amz-dark;
      margin-bottom: 12px;
      transition: color 0.2s;
    }

    .action-title {
      font-size: 14px;
      font-weight: 700;
      color: $text-main;
    }
  }
}

.section-title {
  font-size: 24px;
  margin-bottom: 20px;
  color: $text-main;
  font-weight: 700;
}

/* 主题网格 */
.topics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 50px;

  .topic-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 24px;
    
    .card-header h4 {
      margin: 0 0 16px;
      font-size: 18px;
      color: $text-main;
    }

    .link-list {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 10px;
        
        a {
          color: $amz-blue;
          text-decoration: none;
          font-size: 14px;
          &:hover {
            color: $amz-orange;
            text-decoration: underline;
          }
        }
      }
    }

    .card-footer {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #eee;
      
      .more-link {
        color: $amz-blue;
        text-decoration: none;
        font-size: 13px;
        display: flex;
        align-items: center;
        gap: 4px;
        font-weight: 500;
        
        &:hover { color: $amz-orange; }
      }
    }
  }
}

/* 底部联系 */
.contact-section {
  background: #fff;
  border-radius: 8px;
  padding: 30px;
  text-align: center;
  border: 1px solid #e2e8f0;

  h3 {
    margin: 0 0 20px;
    font-size: 20px;
  }

  .contact-options {
    display: flex;
    justify-content: center;
    gap: 20px;

    .contact-btn {
      width: 160px;
      border-radius: 20px;
      &:hover {
        color: $amz-blue;
        border-color: $amz-blue;
        background: #f0faff;
      }
    }
  }
}

/* 响应式 */
@media (max-width: 992px) {
  .topics-grid { grid-template-columns: repeat(2, 1fr); }
  .quick-actions { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 600px) {
  .topics-grid { grid-template-columns: 1fr; }
  .quick-actions { gap: 10px; }
  .help-hero h2 { font-size: 22px; }
}
</style>