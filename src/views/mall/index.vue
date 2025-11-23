<template>
  <div class="mall">
    <!-- 分类筛选条 -->
    <div class="category-filter">
      <span class="filter-label">按分类筛选:</span>
      <el-button 
        v-for="cat in categoryList" 
        :key="cat"
        :type="selectedCategory === cat ? 'primary' : 'default'"
        @click="filterByCategory(cat)"
      >
        {{ cat }}
      </el-button>
      <el-button 
        :type="selectedCategory === '' ? 'primary' : 'default'"
        @click="filterByCategory('')"
      >
        全部分类
      </el-button>
    </div>

    <!-- 搜索和排序条 -->
    <div class="mall-header">
      <el-input v-model="keyword" placeholder="搜索商品" style="width: 300px" clearable @input="handleSearch" />
      <el-select v-model="sortBy" placeholder="排序" style="width: 200px" @change="handleSort">
        <el-option label="新品首发" value="newest" />
        <el-option label="价格低序" value="price-asc" />
        <el-option label="价格高序" value="price-desc" />
        <el-option label="销量最高" value="sales" />
        <el-option label="评分最高" value="rating" />
      </el-select>
      <el-button type="primary" @click="loadGoods">搜索</el-button>
      <el-button @click="resetSearch" plain>重置</el-button>
    </div>

    <!-- 商品列表 -->
    <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="6" v-for="item in paginatedList" :key="item.id" style="margin-bottom: 20px">
            <el-card :body-style="{ padding: '0px' }" class="goods-card" @click="goToDetail(item.id)">
                <div style="height: 200px; background: #f7f7f7; display: flex; align-items: center; justify-content: center;">
                    <img v-if="item.cover" :src="item.cover" style="max-height: 100%; max-width: 100%">
                    <span v-else>暂无图片</span>
                </div>
                <div style="padding: 14px">
                    <div class="goods-name">{{ item.name }}</div>
                    <div style="font-size: 12px; color: #999; margin-top: 5px">{{ item.category }}</div>
                    <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="color: #b12704; font-weight: bold; font-size: 16px">¥{{ item.price }}</div>
                            <div style="font-size: 12px; color: #999">{{ item.sales }} 人买过</div>
                        </div>
                        <el-button type="primary" size="small" @click.stop="addCart(item)">添加购物车</el-button>
                    </div>
                </div>
            </el-card>
        </el-col>
    </el-row>

    <!-- 分页组件 -->
    <div class="pagination-container" v-if="filteredList.length > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 20, 30, 50]"
        :total="filteredList.length"
        layout="total, sizes, prev, pager, next, jumper"
        @current-page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
      />
    </div>

    <!-- 没有商品提示 -->
    <div v-if="filteredList.length === 0" class="empty-state">
      <el-empty description="没有找到匹配的商品" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCartStore } from '../../store/carts'
import { getGoodsListApi } from '../../api/goods'
import { debounce } from '../../utils/debounce'

const router = useRouter()
const route = useRoute()

const list = ref<any[]>([])
const keyword = ref('')
const sortBy = ref('newest')
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(12)
const cartStore = useCartStore()

// 分类列表
const categoryList = ['电子产品', '服装鞋帽', '家居用品', '食品饮料', '书籍音像', '美妆护肤', '运动户外', '母婴产品']

// 创建防抖搜索函数
const debouncedLoadGoods = debounce(() => {
  loadGoods()
}, 500)

// 过滤后的商品列表（包括关键词、分类、排序）
const filteredList = computed(() => {
  let result = list.value
  
  // 根据分类筛选
  if (selectedCategory.value) {
    result = result.filter(item => item.category === selectedCategory.value)
  }
  
  // 根据关键词搜索
  if (keyword.value) {
    result = result.filter(item => item.name.includes(keyword.value))
  }
  
  // 排序
  const sorted = [...result]
  switch (sortBy.value) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price)
      break
    case 'sales':
      sorted.sort((a, b) => (b.sales || 0) - (a.sales || 0))
      break
    case 'rating':
      sorted.sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0))
      break
    case 'newest':
    default:
      sorted.sort((a, b) => b.id - a.id)
      break
  }
  
  return sorted
})

// 分页后的商品列表
const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const loadGoods = async () => {
  try {
    const params: any = { 
      page: 1, 
      pageSize: 100,
      keyword: keyword.value
    }
    
    const res: any = await getGoodsListApi(params)
    list.value = res.data.list
    currentPage.value = 1
  } catch (error) {
    ElMessage.error('加载商品失败' as any)
  }
}

const handleSearch = () => {
  debouncedLoadGoods()
}

const handleSort = () => {
  currentPage.value = 1
}

const filterByCategory = (category: string) => {
  selectedCategory.value = category
  currentPage.value = 1
}

const resetSearch = () => {
  keyword.value = ''
  sortBy.value = 'newest'
  selectedCategory.value = ''
  currentPage.value = 1
  loadGoods()
}

const handlePageChange = () => {
  // 页码变化时滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handlePageSizeChange = () => {
  currentPage.value = 1
}

const addCart = (item: any) => {
  cartStore.addToCart(item)
  ElMessage.success('已添加到购物 车' as any)
}

const goToDetail = (id: number) => {
  router.push(`/goods/${id}`)
}

// 监听路由变化，获取分类参数
watch(
  () => route.query.category,
  (newCategory) => {
    if (newCategory && typeof newCategory === 'string') {
      selectedCategory.value = newCategory
      currentPage.value = 1
    }
  },
  { immediate: true }
)

onMounted(loadGoods)
</script>

<style scoped lang="scss">
.mall {
  .category-filter {
    background: #fff;
    padding: 16px 20px;
    border-radius: 8px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;

    .filter-label {
      font-weight: 600;
      color: #0f1111;
      white-space: nowrap;
    }

    :deep(.el-button) {
      padding: 6px 12px;
      font-size: 13px;
    }
  }

  .mall-header {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
    background: #fff;
    padding: 16px 20px;
    border-radius: 8px;
  }

  .goods-card {
    transition: all 0.3s ease;
    cursor: pointer;
    border-radius: 8px;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transform: translateY(-4px);
    }
  }

  .goods-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
    color: #0f1111;
    font-weight: 500;
  }

  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 30px;
    padding: 20px;
    background: #fff;
    border-radius: 8px;

    :deep(.el-pagination) {
      display: flex;
      justify-content: center;
    }
  }

  .empty-state {
    background: #fff;
    border-radius: 8px;
    padding: 60px 20px;
    text-align: center;
  }
}
</style>