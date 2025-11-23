<template>
  <div class="amazon-layout">
    <div class="orders-page">
      
      <!-- 面包屑 -->
      <div class="page-breadcrumbs">
        <nav class="breadcrumbs">
          <span>您的账户</span>
          <span class="separator">›</span>
          <span class="current">我的订单</span>
        </nav>
      </div>

      <!-- 页面标题与搜索 -->
      <div class="page-header">
        <h1>我的订单</h1>
        <div class="search-box">
          <el-input
            v-model="keyword"
            placeholder="搜索订单"
            class="amz-search-input"
            @keyup.enter="fetchOrders"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
            <template #append>
              <el-button @click="fetchOrders">搜索订单</el-button>
            </template>
          </el-input>
        </div>
      </div>

      <!-- 状态筛选 Tab (仿亚马逊风格) -->
      <div class="order-tabs">
        <span 
          :class="['tab-item', { active: statusFilter === '' }]" 
          @click="handleFilterChange('')"
        >
          全部订单
        </span>
        <span 
          :class="['tab-item', { active: statusFilter === 'pending' }]" 
          @click="handleFilterChange('pending')"
        >
          待支付 / 处理中
        </span>
        <span 
          :class="['tab-item', { active: statusFilter === 'completed' }]" 
          @click="handleFilterChange('completed')"
        >
          已购买
        </span>
        <span 
          :class="['tab-item', { active: statusFilter === 'cancelled' }]" 
          @click="handleFilterChange('cancelled')"
        >
          已取消
        </span>
      </div>

      <div class="orders-count-label" v-if="!loading">
        <span v-if="list.length > 0">展示 {{ list.length }} 个订单</span>
        <span v-else>暂无符合条件的订单</span>
      </div>

      <!-- 骨架屏 -->
      <div v-if="loading" class="skeleton-container">
        <el-skeleton :rows="3" animated class="skeleton-item" v-for="i in 3" :key="i" />
      </div>

      <!-- 空状态 -->
      <div v-else-if="list.length === 0" class="empty-state">
        <el-empty description="您还没有相关订单" />
        <button class="amz-btn amz-btn-primary" @click="$router.push('/mall')">
          开始购物
        </button>
      </div>

      <!-- 订单列表 -->
      <div v-else class="order-list-container">
        <div v-for="order in paginatedList" :key="order.id" class="amz-order-card">
          
          <!-- 卡片头部：灰色背景信息条 -->
          <div class="card-header">
            <div class="header-left">
              <div class="info-col">
                <span class="label">下单时间</span>
                <span class="value">{{ formatDate(order.create_time) }}</span>
              </div>
              <div class="info-col">
                <span class="label">总计</span>
                <span class="value">¥{{ order.total_amount.toFixed(2) }}</span>
              </div>
              <div class="info-col">
                <span class="label">收货人</span>
                <el-dropdown trigger="hover" class="recipient-dropdown">
                  <span class="value link">
                    {{ userStore.userInfo.username || '我' }} <el-icon><ArrowDown /></el-icon>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>查看地址详情</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
            
            <div class="header-right">
              <div class="order-id-row">
                <span class="label">订单号</span>
                <span class="value"># {{ order.order_no }}</span>
              </div>
              <div class="header-links">
                <span class="link">查看订单详情</span>
                <span class="divider">|</span>
                <span class="link">发票</span>
              </div>
            </div>
          </div>

          <!-- 卡片主体 -->
          <div class="card-body">
            <div class="main-content">
              <!-- 状态标题 -->
              <div class="delivery-status">
                <h2 :class="getStatusClass(order.status)">
                  {{ formatStatusTitle(order.status) }}
                </h2>
                <p class="delivery-date" v-if="order.status === 'completed'">
                  <span class="green-check"><el-icon><Check /></el-icon></span> 
                  {{ getRandomDateDesc() }} 送达
                </p>
                <p class="delivery-desc" v-else>
                  {{ formatStatusDesc(order.status) }}
                </p>
              </div>

              <!-- 商品列表 -->
              <div class="items-container">
                <div v-for="item in order.items" :key="item.id" class="item-row">
                  <div class="item-img-wrapper">
                    <img :src="item.cover" :alt="item.goods_name" />
                  </div>
                  <div class="item-info">
                    <div class="product-title link" @click="goToProduct(item.id)">
                      {{ item.goods_name }}
                    </div>
                    <div class="product-meta">
                      <div class="return-window" v-if="order.status === 'completed'">
                        退换货有效期至 {{ getReturnDate() }}
                      </div>
                      <div class="price-tag">¥ {{ item.price }} × {{ item.count }}</div>
                    </div>
                    <div class="item-actions">
                       <button class="amz-btn amz-btn-primary amz-btn-small icon-btn" v-if="order.status === 'completed'">
                         <el-icon><RefreshRight /></el-icon> 再次购买
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 右侧按钮组 (仿亚马逊右侧操作栏) -->
            <div class="action-sidebar">
              <button class="amz-btn amz-btn-primary block-btn" v-if="order.status === 'pending'">
                立即支付
              </button>
              <button class="amz-btn amz-btn-secondary block-btn">
                跟踪包裹
              </button>
              <button class="amz-btn amz-btn-secondary block-btn" v-if="order.status === 'completed'">
                退换商品
              </button>
              <button class="amz-btn amz-btn-secondary block-btn">
                分享购物收据
              </button>
              <button class="amz-btn amz-btn-secondary block-btn" v-if="order.status === 'completed'">
                撰写商品评价
              </button>
               <button class="amz-btn amz-btn-secondary block-btn" v-if="order.status !== 'cancelled'">
                存档订单
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="list.length > 0" class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20]"
          :total="list.length"
          layout="prev, pager, next"
          background
          class="amz-pagination"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
// @ts-ignore
import Mock from 'mockjs'
import { useUserStore } from '../../store/user'
import { Search, ArrowDown, Check, RefreshRight } from '@element-plus/icons-vue'

const userStore = useUserStore()
const list = ref<any[]>([])
const loading = ref(false)
const keyword = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(5)

// Mock 图片池
const imagePool = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150&h=150&fit=fill',
  'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=150&h=150&fit=fill',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=150&h=150&fit=fill',
  'https://images.unsplash.com/photo-1521017914631-fce94df1bbb8?w=150&h=150&fit=fill',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=150&h=150&fit=fill'
]

const handleFilterChange = (val: string) => {
  statusFilter.value = val
  currentPage.value = 1
  fetchOrders()
}

const goToProduct = (id: string) => {
  console.log('Navigate to product', id)
}

// Mock Data Generation
const generateMockOrders = (count: number = 10) => {
  const orders: any[] = []
  const statuses = statusFilter.value ? [statusFilter.value] : ['pending', 'completed', 'cancelled', 'completed', 'completed']
  
  for (let i = 0; i < count; i++) {
    const items: any[] = []
    const itemCount = Mock.Random.integer(1, 3)
    for (let j = 0; j < itemCount; j++) {
      items.push({
        id: Mock.Random.id(),
        goods_name: Mock.Random.ctitle(10, 25) + ' ' + Mock.Random.pick(['黑色', '白色', '256G', '套装']),
        count: Mock.Random.integer(1, 2),
        price: Mock.Random.integer(89, 2999),
        cover: imagePool[Mock.Random.integer(0, 4)]
      })
    }
    
    orders.push({
      id: i + 1,
      order_no: Mock.Random.integer(100000000, 999999999) + '-' + Mock.Random.integer(1000000, 9999999),
      create_time: Mock.Random.date('yyyy-MM-dd'),
      total_amount: items.reduce((sum, item) => sum + item.price * item.count, 0),
      status: Mock.Random.pick(statuses),
      items: items
    })
  }
  return orders
}

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return list.value.slice(start, end)
})

const fetchOrders = async () => {
  loading.value = true
  list.value = []
  try {
    await new Promise(r => setTimeout(r, 600))
    list.value = generateMockOrders(Mock.Random.integer(3, 8))
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

// Formatters
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatStatusTitle = (status: string) => {
  const map: any = { pending: '等待付款', completed: '已送达', cancelled: '已取消' }
  return map[status]
}

const formatStatusDesc = (status: string) => {
  if (status === 'pending') return '我们需要在您完成付款后发货。'
  if (status === 'cancelled') return '该订单已取消，不会进行扣款。'
  return ''
}

const getStatusClass = (status: string) => {
  if (status === 'completed') return 'text-bold'
  if (status === 'pending') return 'text-warning'
  return 'text-normal'
}

const getRandomDateDesc = () => {
  return Mock.Random.pick(['昨天', '今天', '11月20日', '周一'])
}

const getReturnDate = () => {
  return '2024年1月31日'
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped lang="scss">
/* 亚马逊风格变量 */
$amz-bg: #EAEDED;
$amz-white: #FFFFFF;
$amz-text-primary: #0F1111;
$amz-text-secondary: #565959;
$amz-link: #007185;
$amz-link-hover: #C7511F;
$amz-border: #D5D9D9;
$amz-btn-primary-bg: #FFD814;
$amz-btn-primary-border: #FCD200;
$amz-green: #007600;

.amazon-layout {
  background-color: $amz-bg;
  min-height: 100vh;
  padding-bottom: 60px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.orders-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 14px 18px;

  /* 面包屑 */
  .page-breadcrumbs {
    margin-bottom: 10px;
    .breadcrumbs {
      font-size: 12px;
      color: $amz-text-secondary;
      .separator { margin: 0 4px; }
      .current { color: $amz-link-hover; }
    }
  }

  /* 标题与搜索 */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 10px;

    h1 {
      font-size: 28px;
      font-weight: 400;
      color: $amz-text-primary;
      margin: 0;
    }

    .search-box {
      width: 300px;
      
      :deep(.amz-search-input) {
        .el-input__wrapper {
          border-radius: 4px 0 0 4px;
          box-shadow: 0 1px 2px rgba(15,17,17,.15) inset;
        }
        .el-input-group__append {
          background-color: #333;
          border-color: #333;
          color: #fff;
          border-radius: 0 4px 4px 0;
          button { color: #0F1111; background: #e3e6e6; border: 1px solid #cdcdcd; padding: 0 15px; font-weight: 500; }
          button:hover { background: #d0d5d5; }
        }
      }
    }
  }

  /* Tab 切换 */
  .order-tabs {
    border-bottom: 1px solid #ddd;
    margin-bottom: 12px;
    display: flex;
    gap: 20px;

    .tab-item {
      padding-bottom: 8px;
      font-size: 14px;
      color: $amz-link;
      cursor: pointer;
      position: relative;
      
      &:hover { color: $amz-link-hover; text-decoration: underline; }
      
      &.active {
        color: $amz-text-primary;
        font-weight: 700;
        border-bottom: 2px solid #E47911;
        margin-bottom: -1px;
        z-index: 1;
        text-decoration: none !important;
      }
    }
  }

  .orders-count-label {
    font-size: 14px;
    color: $amz-text-secondary;
    margin-bottom: 12px;
    span { font-weight: 700; color: $amz-text-primary; }
  }

  .empty-state {
    background: #fff;
    border-radius: 8px;
    padding: 40px;
    text-align: center;
    border: 1px solid $amz-border;
  }

  .skeleton-container {
    .skeleton-item { margin-bottom: 20px; background: #fff; padding: 20px; border-radius: 8px; }
  }

  /* 核心：订单卡片 */
  .amz-order-card {
    background: $amz-white;
    border: 1px solid $amz-border;
    border-radius: 8px;
    margin-bottom: 20px;
    overflow: hidden;

    /* 头部灰色条 */
    .card-header {
      background-color: #F0F2F2;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 1px solid $amz-border;
      font-size: 12px;
      color: $amz-text-secondary;

      .header-left {
        display: flex;
        gap: 40px;

        .info-col {
          display: flex;
          flex-direction: column;
          .label { text-transform: uppercase; margin-bottom: 3px; font-size: 11px; }
          .value { color: $amz-text-primary; font-size: 13px; }
          .link { color: $amz-link; cursor: pointer; &:hover { color: $amz-link-hover; text-decoration: underline; } }
          .recipient-dropdown { font-size: 13px; color: $amz-link; }
        }
      }

      .header-right {
        text-align: right;
        .order-id-row { margin-bottom: 6px; }
        .header-links {
          .link { color: $amz-link; cursor: pointer; &:hover { color: $amz-link-hover; text-decoration: underline; } }
          .divider { margin: 0 6px; color: #ccc; }
        }
      }
    }

    /* 卡片内容 */
    .card-body {
      padding: 20px;
      display: flex;
      gap: 20px;

      .main-content {
        flex: 1;

        .delivery-status {
          margin-bottom: 16px;
          h2 { margin: 0 0 4px 0; font-size: 18px; font-weight: 700; }
          .text-bold { color: $amz-text-primary; }
          .text-warning { color: #C45500; }
          
          .delivery-date { color: $amz-green; font-weight: 700; font-size: 14px; }
          .delivery-desc { color: $amz-text-secondary; font-size: 13px; }
        }

        .item-row {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
          &:last-child { margin-bottom: 0; }

          .item-img-wrapper {
            width: 90px;
            height: 90px;
            flex-shrink: 0;
            img { width: 100%; height: 100%; object-fit: contain; }
          }

          .item-info {
            .product-title { font-size: 14px; color: $amz-link; font-weight: 500; margin-bottom: 4px; cursor: pointer; line-height: 1.3; &:hover { color: $amz-link-hover; text-decoration: underline; } }
            .product-meta { font-size: 12px; color: $amz-text-secondary; margin-bottom: 8px; }
            .price-tag { color: #B12704; font-weight: 500; }
            .item-actions { margin-top: 8px; }
          }
        }
      }

      /* 右侧按钮栏 */
      .action-sidebar {
        width: 200px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    }
  }

  /* 按钮通用样式 */
  .amz-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 29px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 13px;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(15,17,17,.15);
    border: 1px solid;
    transition: all 0.1s;
    background: none;
    white-space: nowrap;

    &.amz-btn-primary {
      background-color: $amz-btn-primary-bg;
      border-color: $amz-btn-primary-border;
      color: $amz-text-primary;
      &:hover { background-color: #F7CA00; }
    }

    &.amz-btn-secondary {
      background-color: #FFF;
      border-color: $amz-border;
      color: $amz-text-primary;
      &:hover { background-color: #F7FAFA; }
    }

    &.block-btn { width: 100%; margin-bottom: 4px; }
    
    &.amz-btn-small {
      height: 26px;
      padding: 0 10px;
      font-size: 12px;
      box-shadow: none;
      .el-icon { margin-right: 4px; }
    }
  }

  /* 响应式 */
  @media (max-width: 768px) {
    .orders-page { padding: 10px; }
    .page-header { flex-direction: column; align-items: flex-start; .search-box { width: 100%; } }
    
    .amz-order-card {
      .card-header {
        flex-direction: column;
        gap: 10px;
        .header-left { width: 100%; justify-content: space-between; gap: 10px; }
        .header-right { text-align: left; width: 100%; border-top: 1px solid #eee; padding-top: 8px; display: flex; justify-content: space-between;}
      }
      
      .card-body {
        flex-direction: column;
        .action-sidebar { width: 100%; flex-direction: row; flex-wrap: wrap; .block-btn { width: 48%; } }
      }
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>