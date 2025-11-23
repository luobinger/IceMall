<template>
  <div class="page-container">
    <!-- 顶部筛选与操作栏 -->
    <div class="filter-container">
      <div class="left-panel">
        <div class="search-input-wrapper">
          <el-input
            v-model="keyword"
            placeholder="搜索商品名称 / 编号"
            class="custom-input"
            clearable
            @input="debouncedLoadData"
          >
            <template #prefix>
              <el-icon class="search-icon"><Search /></el-icon>
            </template>
          </el-input>
        </div>
        
        <el-select
          v-model="filterStatus"
          placeholder="商品状态"
          class="custom-select"
          clearable
          @change="debouncedLoadData"
        >
          <el-option label="全部状态" :value="-1" />
          <el-option label="销售中" :value="1" />
          <el-option label="已下架" :value="0" />
        </el-select>
      </div>

      <div class="right-panel">
        <el-button type="primary" class="add-btn" @click="$router.push('/goods-add')">
          <el-icon><Plus /></el-icon>
          <span>发布新商品</span>
        </el-button>
      </div>
    </div>

    <!-- 数据表格卡片 -->
    <div class="table-card" v-loading="loading">
      <el-table
        :data="tableData"
        style="width: 100%"
        :header-cell-style="{ background: '#f8fafc', color: '#64748b', fontWeight: '600', height: '50px' }"
        row-class-name="custom-table-row"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <!-- 商品信息聚合列 -->
        <el-table-column label="商品信息" min-width="280">
          <template #default="{ row }">
            <div class="product-meta-cell">
              <div class="img-wrapper">
                <el-image 
                  :src="row.cover" 
                  fit="cover" 
                  class="product-thumb"
                  :preview-src-list="[row.cover]"
                  preview-teleported
                >
                  <template #error>
                    <div class="img-placeholder"><el-icon><Picture /></el-icon></div>
                  </template>
                </el-image>
              </div>
              <div class="info-wrapper">
                <div class="product-name" @click="handleEdit(row)" title="点击编辑">{{ row.name }}</div>
                <div class="product-tags">
                  <span class="id-tag">#{{ row.id }}</span>
                  <el-tag size="small" effect="plain" type="info" class="cat-tag">{{ row.category }}</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 价格列 -->
        <el-table-column prop="price" label="价格" width="140" sortable>
          <template #default="{ row }">
            <span class="price-text">
              <span class="currency">¥</span>{{ row.price.toFixed(2) }}
            </span>
          </template>
        </el-table-column>

        <!-- 库存列 -->
        <el-table-column prop="stock" label="库存" width="120" sortable>
          <template #default="{ row }">
            <div class="stock-info">
              <span :class="['stock-num', row.stock < 10 ? 'danger' : '']">{{ row.stock }}</span>
              <span v-if="row.stock < 10" class="low-stock-label">低库存</span>
            </div>
          </template>
        </el-table-column>

        <!-- 销量列 -->
        <el-table-column prop="sales" label="总销量" width="120" sortable>
          <template #default="{ row }">
            <span class="sales-num">{{ row.sales }}</span>
          </template>
        </el-table-column>

        <!-- 状态列 -->
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <div class="status-badge" :class="row.status === 1 ? 'active' : 'inactive'">
              <span class="dot"></span>
              <span>{{ row.status === 1 ? '销售中' : '已下架' }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-group">
              <el-tooltip content="编辑商品" placement="top" :show-after="500">
                <el-button circle class="action-btn edit" @click="handleEdit(row)">
                  <el-icon><EditPen /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip :content="row.status === 1 ? '下架商品' : '上架商品'" placement="top" :show-after="500">
                <el-button 
                  circle 
                  :class="['action-btn', row.status === 1 ? 'warning' : 'success']"
                  @click="toggleStatus(row)"
                >
                  <el-icon v-if="row.status === 1"><SoldOut /></el-icon>
                  <el-icon v-else><Sell /></el-icon>
                </el-button>
              </el-tooltip>

              <el-tooltip content="删除" placement="top" :show-after="500">
                <el-button circle class="action-btn delete" @click="handleDelete(row.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 底部工具栏与分页 -->
      <div class="pagination-bar">
        <div class="batch-actions" v-if="multipleSelection.length > 0">
          <span>已选 {{ multipleSelection.length }} 项</span>
          <el-button type="danger" link size="small">批量删除</el-button>
        </div>
        <el-pagination
          background
          layout="total, prev, pager, next, sizes"
          :total="total"
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          @current-change="debouncedLoadData"
          @size-change="debouncedLoadData"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { 
  Search, Plus, Picture, EditPen, 
  Delete, SoldOut, Sell 
} from '@element-plus/icons-vue'
import { getGoodsListApi, deleteGoodsApi, updateGoodsApi } from '../../../api/goods'
import { debounce } from '../../../utils/debounce'
import type { Goods, GoodsParams } from '../../../types/goods'

const router = useRouter()
const tableData = ref<Goods[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const keyword = ref('')
const filterStatus = ref(-1)
const multipleSelection = ref<Goods[]>([])

// 防抖加载
const debouncedLoadData = debounce(() => {
  page.value = 1 // 搜索或筛选变动时重置页码
  loadData()
}, 300)

const loadData = async () => {
  loading.value = true
  try {
    const params: GoodsParams = { 
      page: page.value, 
      pageSize: pageSize.value, 
      keyword: keyword.value 
    }
    const res: any = await getGoodsListApi(params)
    let data = res.data.list
    
    // 前端模拟筛选（实际应由后端处理）
    if (filterStatus.value !== -1) {
      data = data.filter((item: Goods) => item.status === filterStatus.value)
    }
    
    tableData.value = data
    total.value = filterStatus.value !== -1 ? data.length : res.data.total
  } catch (error) {
    ElMessage.error('数据加载异常' as any)
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (val: Goods[]) => {
  multipleSelection.value = val
}

const handleEdit = (row: Goods) => {
  router.push(`/goods-edit/${row.id}`)
}

const toggleStatus = async (row: Goods) => {
  const newStatus = row.status === 1 ? 0 : 1
  const actionText = newStatus === 1 ? '上架' : '下架'
  try {
    await updateGoodsApi(row.id, { status: newStatus })
    row.status = newStatus
    ElMessage.success(`商品已${actionText}` as any)
  } catch (error) {
    ElMessage.error('状态更新失败' as any)
  }
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(
      '删除后将无法恢复，确认移除该商品吗？',
      '删除确认',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
    await deleteGoodsApi(id)
    ElMessage.success('商品已删除' as any)
    loadData()
  } catch (e) {
    // Cancelled
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
/* 变量定义 */
$bg-color: #f4f7fc;
$card-bg: #ffffff;
$primary-color: #667eea;
$text-primary: #1e293b;
$text-secondary: #64748b;
$border-color: #e2e8f0;

.page-container {
  padding: 24px;
  background-color: $bg-color;
  min-height: 100vh;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

/* 顶部筛选栏 */
.filter-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;

  .left-panel {
    display: flex;
    gap: 12px;
    flex: 1;
    
    .search-input-wrapper {
      width: 320px;
    }

    :deep(.custom-input .el-input__wrapper),
    :deep(.custom-select .el-input__wrapper) {
      box-shadow: none;
      background: $card-bg;
      border: 1px solid $border-color;
      border-radius: 8px;
      padding: 8px 12px;
      transition: all 0.2s;

      &:hover {
        border-color: $primary-color;
      }
      &.is-focus {
        border-color: $primary-color;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }
    }
  }

  .add-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    border-radius: 8px;
    padding: 10px 24px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    transition: transform 0.2s;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
    }
    
    .el-icon { margin-right: 6px; }
  }
}

/* 表格卡片容器 */
.table-card {
  background: $card-bg;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0,0,0,0.02);
  overflow: hidden;
}

/* 商品信息单元格 */
.product-meta-cell {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;

  .img-wrapper {
    width: 64px;
    height: 64px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #f1f5f9;
    flex-shrink: 0;

    .product-thumb {
      width: 100%;
      height: 100%;
    }
    
    .img-placeholder {
      width: 100%;
      height: 100%;
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #cbd5e1;
      font-size: 24px;
    }
  }

  .info-wrapper {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .product-name {
      font-weight: 600;
      color: $text-primary;
      font-size: 14px;
      cursor: pointer;
      line-height: 1.4;
      
      &:hover {
        color: $primary-color;
      }
    }

    .product-tags {
      display: flex;
      align-items: center;
      gap: 8px;

      .id-tag {
        font-size: 12px;
        color: #94a3b8;
        font-family: 'DIN Alternate', monospace;
      }
      
      .cat-tag {
        border: none;
        background: #f1f5f9;
        color: #64748b;
      }
    }
  }
}

/* 价格样式 */
.price-text {
  font-family: 'DIN Alternate', sans-serif;
  font-weight: 700;
  color: #0f172a;
  font-size: 15px;
  
  .currency {
    font-size: 12px;
    margin-right: 2px;
    color: #64748b;
  }
}

/* 库存样式 */
.stock-info {
  display: flex;
  flex-direction: column;
  
  .stock-num {
    font-weight: 500;
    color: $text-primary;
    
    &.danger { color: #ef4444; }
  }
  
  .low-stock-label {
    font-size: 10px;
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
    padding: 1px 4px;
    border-radius: 4px;
    width: fit-content;
    margin-top: 2px;
  }
}

/* 状态徽章 */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  &.active {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
    .dot { background: #10b981; box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2); }
  }

  &.inactive {
    background: rgba(100, 116, 139, 0.1);
    color: #64748b;
    .dot { background: #64748b; }
  }
}

/* 操作按钮组 */
.action-group {
  display: flex;
  justify-content: center;
  gap: 8px;

  .action-btn {
    border: 1px solid #f1f5f9;
    background: #fff;
    color: #64748b;
    transition: all 0.2s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    }

    &.edit:hover { border-color: $primary-color; color: $primary-color; background: rgba(102, 126, 234, 0.05); }
    &.warning:hover { border-color: #f59e0b; color: #f59e0b; background: rgba(245, 158, 11, 0.05); }
    &.success:hover { border-color: #10b981; color: #10b981; background: rgba(16, 185, 129, 0.05); }
    &.delete:hover { border-color: #ef4444; color: #ef4444; background: rgba(239, 68, 68, 0.05); }
  }
}

/* 分页栏 */
.pagination-bar {
  padding: 16px 24px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .batch-actions {
    font-size: 13px;
    color: #64748b;
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .page-container { padding: 12px; }
  
  .filter-container {
    flex-direction: column;
    align-items: stretch;
    
    .left-panel {
      flex-direction: column;
      .search-input-wrapper { width: 100%; }
      .custom-select { width: 100%; }
    }
    
    .add-btn { width: 100%; }
  }

  .pagination-bar {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
}
</style>