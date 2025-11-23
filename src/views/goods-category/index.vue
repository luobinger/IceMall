<template>
  <div class="category-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>{{ categoryTitle }}</h1>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>商品分类</el-breadcrumb-item>
        <el-breadcrumb-item>{{ categoryTitle }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 分类商品列表 -->
    <div class="category-content">
      <!-- 筛选和排序 -->
      <div class="filter-section">
        <el-select v-model="sortBy" placeholder="排序" @change="handleSortChange">
          <el-option label="新品首发" value="newest" />
          <el-option label="价格低序" value="price-asc" />
          <el-option label="价格高序" value="price-desc" />
          <el-option label="销量最高" value="sales" />
          <el-option label="评分最高" value="rating" />
        </el-select>
      </div>

      <!-- 商品列表 -->
      <div class="goods-list">
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in sortedList" :key="item.id" class="goods-item">
            <el-card :body-style="{ padding: '0px' }" class="goods-card" @click="goToDetail(item.id)">
              <div class="goods-image">
                <el-image 
                  :src="item.cover" 
                  fit="cover" 
                  lazy
                  :alt="item.name"
                />
              </div>
              <div class="goods-info">
                <div class="goods-name">{{ item.name }}</div>
                <div class="goods-category">{{ item.category }}</div>
                <div class="goods-price">¥{{ item.price }}</div>
                <div class="goods-sales">{{ item.sales }}人已购买</div>
                <div class="goods-rating">
                  <el-rate 
                    v-model="item.ratingValue" 
                    disabled 
                    size="small"
                  />
                </div>
                <el-button 
                  type="primary" 
                  size="small" 
                  class="add-to-cart-btn"
                  @click.stop="addToCart(item)"
                >
                  加入购物车
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          background
          layout="prev, pager, next, jumper, ->, total"
          :total="total"
          v-model:current-page="page"
          :page-size="pageSize"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getGoodsListApi } from '../../api/goods'
import { useCartStore } from '../../store/carts'

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

// 数据状态
const goodsList = ref<any[]>([])
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const sortBy = ref('newest')
const categoryTitle = ref('')

// 计算属性 - 排序后的商品列表
const sortedList = computed(() => {
  let result = [...goodsList.value]
  
  // 排序
  switch (sortBy.value) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'sales':
      result.sort((a, b) => b.sales - a.sales)
      break
    case 'rating':
      result.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))
      break
    case 'newest':
    default:
      // 默认按新活排序（ID递减）
      result.sort((a, b) => b.id - a.id)
      break
  }
  
  return result
})

// 获取分类商品列表
const loadCategoryGoods = async () => {
  try {
    // 获取路由参数中的分类名称
    const category = route.params.category as string;
    
    // 对分类名称进行解码（处理URL编码）
    let decodedCategory = category;
    try {
      decodedCategory = decodeURIComponent(category);
    } catch (e) {
      // 如果解码失败，使用原始值
      console.warn('Failed to decode category, using raw value:', category);
    }
    
    categoryTitle.value = decodedCategory;
    
    const params = {
      page: page.value,
      pageSize: pageSize.value,
      category: decodedCategory
    }
    
    const res: any = await getGoodsListApi(params)
    goodsList.value = res.data.list.map((item: any) => ({
      ...item,
      ratingValue: parseFloat(item.rating)
    }))
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('加载商品失败' as any)
  }
}

// 处理排序变化
const handleSortChange = () => {
  // 排序已经在 computed 中处理
}

// 处理分页变化
const handlePageChange = (newPage: number) => {
  page.value = newPage
  loadCategoryGoods()
}

// 跳转到商品详情
const goToDetail = (id: number) => {
  router.push(`/goods/${id}`)
}

// 添加到购物车
const addToCart = (item: any) => {
  cartStore.addToCart(item)
  ElMessage.success('已添加到购物车' as any)
}

// 监听路由参数变化
onMounted(() => {
  loadCategoryGoods()
})

// 监听路由参数变化，当用户从一个分类页面导航到另一个分类页面时重新加载数据
watch(
  () => route.params.category,
  (newCategory, oldCategory) => {
    if (newCategory !== oldCategory) {
      // 重置分页
      page.value = 1
      loadCategoryGoods()
    }
  }
)
</script>

<style scoped lang="scss">
.category-page {
  padding: 20px;
  background-color: var(--amz-bg-gray);
  min-height: 100%;
}

.page-header {
  background: #fff;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 4px;
  
  h1 {
    margin: 0 0 10px 0;
    color: var(--amz-text-main);
    font-size: 24px;
  }
}

.filter-section {
  background: #fff;
  padding: 15px 20px;
  margin-bottom: 20px;
  border-radius: 4px;
  display: flex;
  justify-content: flex-end;
}

.goods-list {
  .goods-item {
    margin-bottom: 20px;
  }
  .goods-card {
    cursor: pointer;
    transition: box-shadow 0.3s, transform 0.3s;
    height: 100%;
    &:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.18);
      transform: translateY(-6px) scale(1.03);
    }
    .goods-image {
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f7f7f7;
      :deep(.el-image) {
        max-height: 100%;
        max-width: 100%;
      }
    }
    .goods-info {
      padding: 14px;
      .goods-name {
        font-size: 14px;
        color: var(--amz-text-main);
        margin-bottom: 8px;
        height: 40px;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .goods-category {
        font-size: 12px;
        color: #999;
        margin-bottom: 8px;
      }
      .goods-price {
        color: #e74c3c;
        font-weight: bold;
        font-size: 18px;
        margin-bottom: 5px;
      }
      .goods-sales {
        font-size: 12px;
        color: #999;
        margin-bottom: 8px;
      }
      .goods-rating {
        margin-bottom: 10px;
      }
      .add-to-cart-btn {
        width: 100%;
      }
    }
  }
  @media (max-width: 900px) {
    .goods-card { .goods-image{height:120px;} }
  }
  @media (max-width: 600px) {
    .goods-card { .goods-image{height:60px;} .goods-info{padding:6px;} .goods-name{font-size:12px;height:24px;} }
  }
}

.pagination-section {
  background: #fff;
  padding: 20px;
  margin-top: 20px;
  border-radius: 4px;
  display: flex;
  justify-content: center;
}
</style>