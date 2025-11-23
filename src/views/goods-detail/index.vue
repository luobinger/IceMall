<template>
  <div class="goods-detail-container">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/mall' }">在线商城</el-breadcrumb-item>
        <el-breadcrumb-item>{{ goods.category }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ goods.name }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <el-row :gutter="30" class="main-content">
      <!-- 左侧：图片展示区 -->
      <el-col :xs="24" :sm="12" :md="10">
        <div class="image-section">
          <!-- 主图 -->
          <div class="main-image">
            <img :src="currentImage" :alt="goods.name" />
            <div v-if="goods.status === 0" class="out-of-stock-overlay">
              <span>已下架</span>
            </div>
            <!-- 左右翻页箭头 -->
            <button 
              v-if="imageList.length > 1"
              class="image-nav prev-btn" 
              @click="previousImage"
              title="上一张"
            >
              <el-icon><ArrowLeft /></el-icon>
            </button>
            <button 
              v-if="imageList.length > 1"
              class="image-nav next-btn" 
              @click="nextImage"
              title="下一张"
            >
              <el-icon><ArrowRight /></el-icon>
            </button>
            <!-- 图片计数器 -->
            <div v-if="imageList.length > 1" class="image-counter">
              {{ currentImageIndex + 1 }} / {{ imageList.length }}
            </div>
          </div>
          
          <!-- 缩略图列表 -->
          <div class="thumbnail-list">
            <div 
              v-for="(img, index) in imageList" 
              :key="index"
              :class="['thumbnail', { active: currentImageIndex === index }]"
              @click="currentImageIndex = index"
              @mouseenter="currentImageIndex = index"
            >
              <img :src="img" :alt="`Product ${index}`" />
            </div>
          </div>
        </div>
      </el-col>

      <!-- 右侧：商品信息 -->
      <el-col :xs="24" :sm="12" :md="14">
        <div class="info-section">
          <!-- 商品名称 -->
          <h1 class="product-title">{{ goods.name }}</h1>
          
          <!-- 评分和销量 -->
          <div class="rating-row">
            <div class="rating-info">
              <el-rate v-model="ratingValue" disabled show-score />
              <span class="sales-info">({{ goods.sales }} 人买过)</span>
            </div>
          </div>

          <el-divider />

          <!-- 价格区域 -->
          <div class="price-section">
            <div class="price-row">
              <span class="price-label">价格:</span>
              <span class="current-price">¥{{ goods.price }}</span>
              <span class="original-price">¥{{ Math.round(goods.price * 1.2) }}</span>
            </div>
          </div>

          <el-divider />

          <!-- 库存状态 -->
          <div class="stock-row">
            <span class="info-label">库存:</span>
            <span v-if="goods.stock > 0" class="stock-available">
              <el-icon style="color: #67c23a"><SuccessFilled /></el-icon>
              {{ goods.stock }} 件可购
            </span>
            <span v-else class="stock-unavailable">
              <el-icon style="color: #f56c6c"><CircleCloseFilled /></el-icon>
              暂无库存
            </span>
          </div>

          <!-- 分类信息 -->
          <div class="category-row">
            <span class="info-label">分类:</span>
            <el-tag>{{ goods.category }}</el-tag>
          </div>

          <!-- 描述信息 -->
          <div class="description-row">
            <span class="info-label">描述:</span>
            <p class="description-text">{{ goods.description }}</p>
          </div>

          <el-divider />

          <!-- 数量选择 -->
          <div class="quantity-section">
            <span class="info-label">数量:</span>
            <el-input-number 
              v-model="quantity" 
              :min="1" 
              :max="goods.stock > 0 ? goods.stock : 1"
              :disabled="goods.stock === 0"
            />
            <span class="quantity-tip" v-if="goods.stock > 0">
              (最多可购 {{ goods.stock }} 件)
            </span>
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <el-button 
              type="primary" 
              size="large" 
              @click="addToCart"
              :disabled="goods.stock === 0"
              class="add-cart-btn"
            >
              <el-icon><ShoppingCart /></el-icon>
              {{ goods.stock > 0 ? '加入购物车' : '暂无库存' }}
            </el-button>
            <el-button 
              size="large"
              class="favorite-btn"
              :type="isFavorite ? 'primary' : 'default'"
              @click="toggleFavorite"
            >
              <el-icon><Star /></el-icon>
              {{ isFavorite ? '取消收藏' : '收藏商品' }}
            </el-button>
          </div>

          <!-- 额外信息 -->
          <div class="additional-info">
            <div class="info-item">
              <el-icon><Notification /></el-icon>
              <span>免费配送</span>
            </div>
            <div class="info-item">
              <el-icon><Delete /></el-icon>
              <span>退货无忧</span>
            </div>
            <div class="info-item">
              <el-icon><Check /></el-icon>
              <span>正品保证</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 商品详情描述 -->
    <el-row style="margin-top: 40px">
      <el-col :span="24">
        <el-card shadow="hover" class="detail-card">
          <template #header>
            <div class="card-header">
              <span>商品详情</span>
            </div>
          </template>
          <div class="description-content">
            <img v-for="(img, idx) in detailImages" :key="idx" :src="img" :alt="`Detail ${idx}`" class="detail-img" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 返回按钮 -->
    <div class="back-button-row">
      <el-button @click="goBack" plain>
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getGoodsDetailApi } from '../../api/goods'
import { useCartStore } from '../../store/carts'
import type { Goods } from '../../types/goods'
import { 
  Star, 
  ShoppingCart, 
  Notification,
  Delete,
  Check,
  SuccessFilled,
  CircleCloseFilled,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()

const goods = ref<Goods>({
  id: 0,
  name: '',
  description: '',
  price: 0,
  stock: 0,
  cover: '',
  category: '',
  sales: 0,
  rating: '5',
  status: 1,
  createTime: ''
})

const quantity = ref(1)
const currentImageIndex = ref(0)
const isFavorite = ref(false)

// 商品图片列表（模拟多张图片）
const imageList = computed(() => {
  const baseImg = goods.value.cover
  if (!baseImg) return []
  // 返回相同图片多次以展示效果，实际应有多张不同的图片
  return [
    baseImg,
    baseImg.replace('w=200', 'w=300'),
    baseImg,
    baseImg
  ]
})

const currentImage = computed(() => {
  return imageList.value[currentImageIndex.value] || goods.value.cover
})

const ratingValue = computed(() => parseFloat(goods.value.rating))

// 详情图片列表
const detailImages = computed(() => {
  if (!goods.value.cover) return []
  return [goods.value.cover]
})

const loadGoodsDetail = async () => {
  try {
    const id = route.params.id
    const res: any = await getGoodsDetailApi(Number(id))
    if (res.data) {
      goods.value = res.data
      currentImageIndex.value = 0
      checkIsFavorite()
    } else {
      ElMessage.error('商品不存在' as any)
      router.back()
    }
  } catch (error) {
    ElMessage.error('加载商品详情失败' as any)
    router.back()
  }
}

const addToCart = () => {
  for (let i = 0; i < quantity.value; i++) {
    cartStore.addToCart(goods.value)
  }
  ElMessage.success(`成功添加 ${quantity.value} 件商品到购物车` as any)
  quantity.value = 1
}

const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
  const message = isFavorite.value 
    ? `已收藏 ${goods.value.name}` 
    : `已取消收藏 ${goods.value.name}`
  ElMessage.success(message as any)
  
  // 保存到本地存储
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  if (isFavorite.value) {
    if (!favorites.some((fav: any) => fav.id === goods.value.id)) {
      favorites.push(goods.value)
    }
  } else {
    const index = favorites.findIndex((fav: any) => fav.id === goods.value.id)
    if (index > -1) {
      favorites.splice(index, 1)
    }
  }
  localStorage.setItem('favorites', JSON.stringify(favorites))
}

const checkIsFavorite = () => {
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  isFavorite.value = favorites.some((fav: any) => fav.id === goods.value.id)
}

const previousImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  } else {
    currentImageIndex.value = imageList.value.length - 1
  }
}

const nextImage = () => {
  if (currentImageIndex.value < imageList.value.length - 1) {
    currentImageIndex.value++
  } else {
    currentImageIndex.value = 0
  }
}

const goBack = () => {
  router.back()
}

onMounted(loadGoodsDetail)
</script>

<style scoped lang="scss">
.goods-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;

  .breadcrumb {
    margin-bottom: 24px;
    
    :deep(.el-breadcrumb__inner) {
      color: #565959;
      font-size: 13px;
    }
  }

  .main-content {
    .image-section {
      .main-image {
        position: relative;
        width: 100%;
        aspect-ratio: 1;
        background: #f9f9f9;
        border: 1px solid #e9e9e9;
        border-radius: 8px;
        overflow: hidden;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          cursor: zoom-in;
          transition: transform 0.3s;

          &:hover {
            transform: scale(1.05);
          }
        }

        .out-of-stock-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 24px;
          font-weight: bold;
        }

        .image-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid #e9e9e9;
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
          z-index: 10;

          &:hover {
            background: rgba(255, 255, 255, 0.95);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          }

          :deep(.el-icon) {
            font-size: 20px;
            color: #0066cc;
          }
        }

        .prev-btn {
          left: 12px;
        }

        .next-btn {
          right: 12px;
        }

        .image-counter {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(0, 0, 0, 0.7);
          color: #fff;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }
      }

      .thumbnail-list {
        display: flex;
        gap: 8px;
        overflow-x: auto;

        .thumbnail {
          flex-shrink: 0;
          width: 80px;
          height: 80px;
          border: 2px solid transparent;
          border-radius: 4px;
          overflow: hidden;
          cursor: pointer;
          background: #f9f9f9;
          transition: all 0.3s;

          img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          &:hover {
            border-color: #0066cc;
          }

          &.active {
            border-color: #0066cc;
            background: #f0f6ff;
          }
        }
      }
    }

    .info-section {
      .product-title {
        font-size: 24px;
        font-weight: 400;
        color: #0f1111;
        margin: 0 0 16px 0;
        line-height: 1.4;
      }

      .rating-row {
        margin-bottom: 16px;

        .rating-info {
          display: flex;
          align-items: center;
          gap: 12px;

          :deep(.el-rate) {
            font-size: 14px;
          }

          .sales-info {
            color: #565959;
            font-size: 14px;
          }
        }
      }

      .price-section {
        margin: 16px 0;

        .price-row {
          display: flex;
          align-items: baseline;
          gap: 12px;

          .price-label {
            color: #565959;
            font-size: 14px;
            font-weight: 500;
          }

          .current-price {
            font-size: 28px;
            font-weight: 700;
            color: #b12704;
          }

          .original-price {
            font-size: 14px;
            color: #999;
            text-decoration: line-through;
          }
        }
      }

      .stock-row,
      .category-row,
      .description-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin: 16px 0;

        .info-label {
          color: #565959;
          font-size: 14px;
          font-weight: 500;
          min-width: 60px;
        }

        .stock-available,
        .stock-unavailable {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .stock-available {
          color: #067d62;
        }

        .stock-unavailable {
          color: #f56c6c;
        }

        .description-text {
          margin: 0;
          color: #565959;
          font-size: 14px;
          line-height: 1.6;
          max-width: 400px;
        }
      }

      .quantity-section {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 20px 0;

        .info-label {
          color: #565959;
          font-size: 14px;
          font-weight: 500;
          min-width: 60px;
        }

        :deep(.el-input-number) {
          width: 120px;
        }

        .quantity-tip {
          color: #999;
          font-size: 12px;
        }
      }

      .action-buttons {
        display: flex;
        gap: 12px;
        margin: 24px 0;

        .add-cart-btn {
          flex: 1;
          height: 44px;
          font-size: 16px;
          font-weight: 600;
        }

        .favorite-btn {
          width: 120px;
          height: 44px;
          font-size: 16px;
        }
      }

      .additional-info {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-top: 24px;
        padding-top: 24px;
        border-top: 1px solid #e9e9e9;

        .info-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #565959;
          font-size: 13px;

          :deep(.el-icon) {
            font-size: 18px;
            color: #0066cc;
          }
        }
      }
    }
  }

  .detail-card {
    :deep(.el-card__header) {
      padding: 16px 20px;
      border-bottom: 1px solid #e9e9e9;
    }

    :deep(.el-card__body) {
      padding: 20px;
    }

    .card-header {
      font-size: 16px;
      font-weight: 600;
      color: #0f1111;
    }

    .description-content {
      .detail-img {
        width: 100%;
        max-width: 800px;
        margin: 20px auto;
        display: block;
        border-radius: 4px;
      }
    }
  }

  .back-button-row {
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #e9e9e9;
  }
}

@media (max-width: 768px) {
  .goods-detail-container {
    .main-content {
      :deep(.el-col) {
        margin-bottom: 20px;
      }

      .info-section {
        .action-buttons {
          flex-direction: column;

          .favorite-btn {
            width: 100%;
          }
        }

        .additional-info {
          grid-template-columns: 1fr;
        }
      }
    }
  }
}
</style>