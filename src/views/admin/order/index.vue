<template>
  <div class="page-container">
    <!-- 顶部筛选栏 -->
    <div class="filter-card">
      <div class="filter-left">
        <div class="search-wrapper">
          <el-input 
            v-model="searchKeyword" 
            placeholder="搜索订单号 / 客户姓名" 
            class="tech-input" 
            clearable 
            @input="debouncedSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        
        <el-select 
          v-model="filterStatus" 
          placeholder="订单状态" 
          class="tech-select" 
          clearable 
          @change="loadData"
        >
          <el-option label="全部订单" :value="-1" />
          <el-option label="待支付" :value="0" />
          <el-option label="已支付" :value="1" />
          <el-option label="已发货" :value="2" />
          <el-option label="已完成" :value="3" />
        </el-select>
      </div>

      <div class="filter-right">
        <el-button type="primary" class="tech-btn primary-btn" @click="loadData">
          <el-icon><Refresh /></el-icon> 刷新数据
        </el-button>
      </div>
    </div>

    <!-- 订单表格 -->
    <div class="table-card" v-loading="loading">
      <el-table 
        :data="filteredTableData" 
        style="width: 100%" 
        :header-cell-style="{ 
          background: '#f8fafc', 
          color: '#475569', 
          fontWeight: '600', 
          height: '56px',
          borderBottom: '1px solid #e2e8f0'
        }"
        :cell-style="{ padding: '12px 0' }"
        row-class-name="tech-table-row"
      >
        <!-- 1. 订单信息 (定宽: 足够显示长订单号和时间) -->
        <el-table-column label="订单编号 / 时间" width="240" fixed="left">
          <template #default="{ row }">
            <div class="order-meta">
              <div class="order-no" @click="handleView(row)">
                <span class="hash">#</span>{{ row.orderNo }}
              </div>
              <div class="create-time">
                <el-icon><Clock /></el-icon>{{ row.createTime }}
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 2. 商品信息 (自适应: 占据剩余主要空间) -->
        <el-table-column label="商品详情" min-width="300">
          <template #default="{ row }">
            <div class="goods-info">
              <div class="goods-icon">
                <el-icon><Goods /></el-icon>
              </div>
              <div class="goods-detail">
                <span class="goods-name" :title="row.goodsName">{{ row.goodsName }}</span>
                <div class="goods-sub">
                  <span class="qty">x{{ row.quantity }}</span>
                  <span class="sku-badge">标准版</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 3. 客户 (定宽) -->
        <el-table-column label="客户" width="160">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="28" icon="UserFilled" class="user-avatar" :style="{ backgroundColor: stringToColor(row.userName) }" />
              <span class="user-name">{{ row.userName }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 4. 总金额 (定宽 + 右对齐) -->
        <el-table-column label="实付金额" width="160" align="right">
          <template #default="{ row }">
            <div class="price-wrapper">
              <span class="currency">¥</span>
              <span class="amount">{{ row.totalAmount }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 5. 状态 (定宽 + 居中) -->
        <el-table-column label="状态" width="140" align="center">
          <template #default="{ row }">
            <div class="status-badge" :class="getStatusClass(row.status)">
              <span class="dot"></span>
              <span>{{ row.statusName }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 6. 操作 (定宽 + 居中 + 固定右侧) -->
        <el-table-column label="操作" width="160" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-group">
              <!-- 主要操作 -->
              <el-tooltip content="立即发货" placement="top" v-if="row.status === 1">
                <el-button circle class="action-btn primary-action" @click="handleDelivery(row)">
                  <el-icon><Van /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip content="确认支付" placement="top" v-if="row.status === 0">
                <el-button circle class="action-btn success-action" @click="handlePay(row)">
                  <el-icon><Money /></el-icon>
                </el-button>
              </el-tooltip>

              <!-- 常规操作 -->
              <el-tooltip content="详情" placement="top">
                <el-button circle class="action-btn" @click="handleView(row)">
                  <el-icon><Document /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip content="删除" placement="top">
                <el-button circle class="action-btn delete" @click="handleDelete()">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-bar">
        <span class="total-text">共 {{ total }} 条订单</span>
        <el-pagination
          background
          layout="prev, pager, next, sizes"
          :total="total"
          v-model:current-page="page"
          :page-sizes="[10, 20, 50]"
          @current-change="loadData"
        />
      </div>
    </div>

    <!-- 详情弹窗保持不变... -->
    <el-dialog v-model="detailDialogVisible" title="订单详情" width="600px" class="order-detail-dialog" align-center>
        <!-- 弹窗内容与上一版一致，此处省略以节省篇幅 -->
        <div class="receipt-container">
             <div class="receipt-header">
                 <div class="status-text">{{ currentOrder.statusName }}</div>
                 <div class="order-no">#{{ currentOrder.orderNo }}</div>
             </div>
             <div class="receipt-body">
                 <p>商品：{{ currentOrder.goodsName }} x {{ currentOrder.quantity }}</p>
                 <p>金额：¥{{ currentOrder.totalAmount }}</p>
                 <p>地址：{{ currentOrder.address }}</p>
             </div>
        </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search, Refresh, Document, Delete, 
  Van, Money, Clock, Goods
} from '@element-plus/icons-vue'
import { getOrderListApi } from '../../../api/order'
import { debounce } from '../../../utils/debounce'

// ... 数据逻辑保持不变 ...
const tableData = ref<any[]>([])
const page = ref(1)
const total = ref(0)
const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref(-1)
const detailDialogVisible = ref(false)
const currentOrder = ref<any>({})

// 生成随机头像背景色
const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
  return '#' + '00000'.substring(0, 6 - c.length) + c;
}

const filteredTableData = computed(() => {
  let result = tableData.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(order => 
      order.orderNo.toLowerCase().includes(keyword) || 
      order.userName.toLowerCase().includes(keyword)
    )
  }
  return result
})

const debouncedSearch = debounce(() => { loadData() }, 500)

const getStatusClass = (status: number) => {
  const map: any = { 0: 'pending', 1: 'paid', 2: 'shipped', 3: 'done' }
  return map[status] || 'default'
}

const loadData = async () => {
  loading.value = true
  try {
    const params: any = { page: page.value, pageSize: 10, status: filterStatus.value !== -1 ? filterStatus.value : undefined }
    const res: any = await getOrderListApi(params)
    // Mock Data Transform
    tableData.value = (res.data.list || []).map((order: any) => ({
      id: order.id,
      orderNo: order.orderNo || 'ORD-' + Math.floor(Math.random()*1000000),
      userName: order.userName || 'User',
      goodsName: order.goodsName || 'Product Name',
      quantity: order.quantity || 1,
      totalAmount: order.totalAmount || 0,
      statusName: ['待支付','已支付','已发货','已完成'][order.status] || '未知',
      status: order.status,
      address: order.address || 'Address',
      createTime: order.createTime || '2024-01-01 12:00:00'
    }))
    total.value = res.data.total
  } catch (error) { ElMessage.error('Error' as any) } finally { loading.value = false }
}

// 操作函数占位
const handlePay = async (row: any) => { ElMessage.success('支付成功' as any); row.status = 1; row.statusName = '已支付' }
const handleDelivery = async (row: any) => { ElMessage.success('发货成功' as any); row.status = 2; row.statusName = '已发货' }
const handleDelete = async () => { ElMessage.success('删除成功' as any); loadData() }
const handleView = (row: any) => { currentOrder.value = row; detailDialogVisible.value = true }

onMounted(loadData)
</script>

<style scoped lang="scss">
/* 变量 */
$bg-color: #f4f7fc;
$card-bg: #ffffff;
$primary-color: #667eea;
$text-main: #1e293b;
$text-sub: #64748b;
$border-color: #e2e8f0;

.page-container {
  padding: 24px;
  background-color: $bg-color;
  min-height: 100vh;
  font-family: 'Inter', sans-serif;
}

/* 筛选区 */
.filter-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  .filter-left {
    display: flex;
    gap: 12px;
    .search-wrapper { width: 280px; }
    
    :deep(.tech-input .el-input__wrapper),
    :deep(.tech-select .el-input__wrapper) {
      box-shadow: none;
      background: $card-bg;
      border: 1px solid $border-color;
      border-radius: 8px;
      padding: 6px 12px;
      &:hover { border-color: $primary-color; }
      &.is-focus { border-color: $primary-color; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
    }
  }

  .tech-btn {
    border-radius: 8px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.25);
    &:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(102, 126, 234, 0.35); }
  }
}

/* 表格卡片 */
.table-card {
  background: $card-bg;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0,0,0,0.02);
  overflow: hidden;
}

/* --- 表格列内容样式优化 --- */

/* 1. 订单号 & 时间 */
.order-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  
  .order-no {
    font-family: 'DIN Alternate', monospace;
    font-weight: 600;
    color: $text-main;
    font-size: 14px;
    cursor: pointer;
    transition: color 0.2s;
    
    .hash { color: $text-sub; margin-right: 1px; font-weight: 400; }
    &:hover { color: $primary-color; text-decoration: underline; }
  }
  
  .create-time {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #94a3b8;
    .el-icon { font-size: 11px; }
  }
}

/* 2. 商品信息 (重点优化) */
.goods-info {
  display: flex;
  align-items: center;
  gap: 12px;
  
  .goods-icon {
    width: 36px;
    height: 36px;
    background: #f1f5f9;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
    flex-shrink: 0;
  }
  
  .goods-detail {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0; /* 防止flex子元素溢出 */
    
    .goods-name {
      font-size: 14px;
      color: $text-main;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 100%;
    }
    
    .goods-sub {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .qty { font-size: 12px; color: $text-sub; background: #f8fafc; padding: 1px 6px; border-radius: 4px; border: 1px solid #e2e8f0; }
      .sku-badge { font-size: 11px; color: #94a3b8; }
    }
  }
}

/* 3. 客户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  
  .user-avatar { color: #fff; font-size: 12px; }
  .user-name { font-size: 14px; color: $text-main; font-weight: 500; }
}

/* 4. 价格 */
.price-wrapper {
  font-family: 'DIN Alternate', sans-serif;
  color: #0f172a;
  
  .currency { font-size: 12px; color: $text-sub; margin-right: 2px; }
  .amount { font-size: 16px; font-weight: 700; }
}

/* 5. 状态徽章 */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  width: fit-content;
  margin: 0 auto;
  
  .dot { width: 6px; height: 6px; border-radius: 50%; }

  &.pending { background: #fff7ed; color: #d97706; .dot { background: #d97706; } }
  &.paid { background: #eff6ff; color: #2563eb; .dot { background: #2563eb; } }
  &.shipped { background: #f5f3ff; color: #7c3aed; .dot { background: #7c3aed; } }
  &.done { background: #f0fdf4; color: #059669; .dot { background: #059669; } }
}

/* 6. 操作栏 */
.action-group {
  display: flex;
  justify-content: center;
  gap: 8px;

  .action-btn {
    border: 1px solid transparent;
    background: #f8fafc;
    color: $text-sub;
    transition: all 0.2s;
    
    &:hover { transform: translateY(-2px); background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.08); }
    
    &.primary-action { color: #7c3aed; background: rgba(124, 58, 237, 0.1); &:hover { background: #7c3aed; color: #fff; } }
    &.success-action { color: #2563eb; background: rgba(37, 99, 235, 0.1); &:hover { background: #2563eb; color: #fff; } }
    &.delete:hover { color: #ef4444; }
  }
}

/* 分页 */
.pagination-bar {
  padding: 12px 24px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .total-text { font-size: 13px; color: $text-sub; }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .page-container { padding: 12px; }
  .filter-card { flex-direction: column; .filter-left { width: 100%; flex-direction: column; .search-wrapper { width: 100%; } } }
}
</style>