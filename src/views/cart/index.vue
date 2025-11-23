<template>
  <div class="amazon-layout">
    <div class="cart-page">
      
      <!-- 页面为空 -->
      <div v-if="cartStore.items.length === 0" class="empty-cart-container">
        <div class="empty-cart-box">
          <img src="https://m.media-amazon.com/images/G/01/cart/empty/kettle-desaturated._CB445243794_.svg" alt="Empty Cart" class="empty-img" />
          <div class="empty-text">
            <h2>您的购物车是空的</h2>
            <p>您的购物车中没有商品。继续购物，挑选您喜欢的商品。</p>
            <button class="amz-btn amz-btn-primary" @click="$router.push('/mall')">
              继续购物
            </button>
          </div>
        </div>
      </div>

      <!-- 购物车有商品 -->
      <div v-else class="cart-main-grid">
        <!-- 左侧：商品列表区 -->
        <div class="cart-left-section">
          <div class="amz-card cart-list-card">
            <div class="cart-header">
              <h1>购物车</h1>
              <span class="price-header-label">价格</span>
            </div>

            <!-- 列表循环 -->
            <div class="cart-items-list">
              <div v-for="item in cartStore.items" :key="item.id" class="cart-item-row">
                
                <!-- 勾选框 (适配国内习惯) -->
                <div class="item-check">
                  <el-checkbox v-model="selectedItems[item.id]" size="large" />
                </div>

                <!-- 图片 -->
                <div class="item-image" @click="goToProduct(item.id)">
                  <img :src="item.cover" :alt="item.name" />
                </div>

                <!-- 信息主体 -->
                <div class="item-details">
                  <div class="item-title-row">
                    <h3 class="product-title" @click="goToProduct(item.id)">{{ item.name }}</h3>
                    <!-- 移动端显示价格 -->
                    <div class="mobile-price">¥{{ item.price.toFixed(2) }}</div>
                  </div>

                  <div class="stock-status">有货</div>
                  <div class="shipping-info">
                    <span class="prime-logo">Prime</span> 
                    <span class="text-muted">免费配送</span>
                  </div>

                  <!-- 操作栏：数量与删除 -->
                  <div class="action-row">
                    <!-- 数量选择器 (仿亚马逊下拉框风格，这里用简易按钮模拟) -->
                    <div class="qty-selector">
                      <span class="qty-label">数量:</span>
                      <div class="qty-controls">
                        <button class="qty-btn" @click="decreaseQuantity(item.id)" :disabled="item.count <= 1">-</button>
                        <input type="text" v-model.number="item.count" class="qty-input" readonly />
                        <button class="qty-btn" @click="increaseQuantity(item.id)">+</button>
                      </div>
                    </div>
                    
                    <div class="vertical-divider">|</div>
                    <span class="action-link" @click="removeItem(item.id)">删除</span>
                    <div class="vertical-divider">|</div>
                    <span class="action-link">保存以备后用</span>
                  </div>
                </div>

                <!-- 价格 (桌面端显示) -->
                <div class="item-price-col">
                  <span class="price-text">¥{{ (item.price * item.count).toFixed(2) }}</span>
                </div>
              </div>
            </div>
            
            <!-- 底部小计 -->
            <div class="cart-footer-subtotal">
              <span class="subtotal-text">
                小计 ({{ totalCount }} 件商品): 
                <span class="subtotal-price">¥{{ totalPrice.toFixed(2) }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- 右侧：结算侧边栏 -->
        <div class="cart-right-section">
          <div class="amz-card checkout-card">
            <div class="subtotal-box">
              <div class="subtotal-row">
                <span class="subtotal-label">小计 ({{ totalCount }} 件商品):</span>
                <span class="subtotal-value">¥{{ totalPrice.toFixed(2) }}</span>
              </div>
              <div class="gift-check">
                 <el-checkbox>此订单包含礼品</el-checkbox>
              </div>
            </div>

            <button 
              class="amz-btn amz-btn-primary checkout-btn"
              :disabled="totalCount === 0"
              @click="goToCheckout"
            >
              进入结算中心
            </button>
          </div>

          <!-- 推荐商品 (Mock) -->
          <div class="amz-card recommend-card">
            <h4>购买该商品的顾客还购买了：</h4>
            <div class="rec-item">
               <img src="https://via.placeholder.com/60" alt="" />
               <div class="rec-info">
                 <div class="link">屏幕清洁套装</div>
                 <div class="price">¥29.90</div>
                 <button class="amz-btn amz-btn-secondary amz-btn-xs">加入购物车</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../store/carts'
import { ElMessage } from 'element-plus'

const router = useRouter()
const cartStore = useCartStore()
const selectedItems = reactive<Record<number, boolean>>({})

// 初始化选中状态
onMounted(() => {
  cartStore.items.forEach(item => {
    selectedItems[item.id] = true
  })
})

// 计算选中的商品总数
const totalCount = computed(() => {
  return cartStore.items.reduce((sum, item) => {
    return selectedItems[item.id] ? sum + item.count : sum
  }, 0)
})

// 计算选中的总价
const totalPrice = computed(() => {
  return cartStore.items.reduce((sum, item) => {
    return selectedItems[item.id] ? sum + (item.price * item.count) : sum
  }, 0)
})

const increaseQuantity = (goodsId: number) => {
  cartStore.updateQuantity(goodsId, 1, true) // 增量更新
}

const decreaseQuantity = (goodsId: number) => {
  const item = cartStore.items.find(i => i.id === goodsId)
  if (item && item.count > 1) {
    cartStore.updateQuantity(goodsId, -1, true)
  }
}

const removeItem = (goodsId: number) => {
  cartStore.removeFromCart(goodsId)
  delete selectedItems[goodsId]
  ElMessage.success('商品已移除' as any)
}

const goToCheckout = () => {
  if (totalCount.value === 0) {
    ElMessage.warning('请至少选择一件商品' as any)
    return
  }
  router.push('/checkout')
}

const goToProduct = (id: number) => {
  router.push(`/goods/${id}`)
}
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
$amz-price-red: #B12704;
$amz-green: #007600;

.amazon-layout {
  background-color: $amz-bg;
  min-height: 100vh;
  padding-bottom: 60px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.cart-page {
  max-width: 1480px;
  margin: 0 auto;
  padding: 18px;
}

/* 空购物车样式 */
.empty-cart-container {
  background: #fff;
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  
  .empty-cart-box {
    display: flex;
    gap: 30px;
    align-items: flex-start;
    max-width: 800px;

    .empty-img { width: 300px; }
    
    .empty-text {
      padding-top: 20px;
      h2 { font-size: 24px; margin: 0 0 10px 0; font-weight: 400; }
      p { margin-bottom: 20px; color: $amz-text-primary; }
    }
  }
}

/* 网格布局 */
.cart-main-grid {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

/* 左侧列表 */
.cart-left-section {
  flex: 1;
  min-width: 0; 
  
  .amz-card {
    background: #fff;
    padding: 20px;
    margin-bottom: 24px;
  }

  .cart-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1px solid #DDD;
    padding-bottom: 10px;
    margin-bottom: 10px;
    
    h1 { font-size: 28px; font-weight: 400; margin: 0; }
    .price-header-label { font-size: 14px; color: $amz-text-secondary; padding-right: 10px; }
  }

  .cart-item-row {
    display: flex;
    padding: 20px 0;
    border-bottom: 1px solid #DDD;
    gap: 16px;

    .item-check { padding-top: 40px; }
    
    .item-image {
      width: 180px;
      height: 180px;
      flex-shrink: 0;
      cursor: pointer;
      img { width: 100%; height: 100%; object-fit: contain; }
    }

    .item-details {
      flex: 1;
      
      .item-title-row {
        display: flex; justify-content: space-between;
        .product-title { 
          font-size: 18px; font-weight: 500; color: $amz-text-primary; margin: 0 0 8px 0; line-height: 1.3; cursor: pointer; 
          &:hover { color: $amz-link-hover; text-decoration: underline; }
        }
        .mobile-price { display: none; font-weight: 700; }
      }

      .stock-status { color: $amz-green; font-size: 12px; margin-bottom: 4px; }
      .shipping-info { 
        font-size: 12px; margin-bottom: 10px; 
        .prime-logo { color: #00A8E1; font-weight: 700; font-style: italic; margin-right: 5px; }
        .text-muted { color: $amz-text-secondary; }
      }
      
      .action-row {
        display: flex; align-items: center; font-size: 12px; color: $amz-link;
        
        .qty-selector {
          display: flex; align-items: center; margin-right: 10px;
          .qty-label { color: $amz-text-primary; margin-right: 5px; }
          .qty-controls {
             display: flex; border: 1px solid #D5D9D9; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 5px rgba(15,17,17,.15);
             .qty-btn { border: none; background: #F0F2F2; width: 24px; height: 24px; cursor: pointer; &:hover { background: #E3E6E6; } &:disabled { color: #ccc; cursor: not-allowed; } }
             .qty-input { width: 30px; border: none; text-align: center; font-size: 13px; border-left: 1px solid #D5D9D9; border-right: 1px solid #D5D9D9; outline: none;}
          }
        }
        
        .vertical-divider { margin: 0 8px; color: #DDD; font-size: 10px; }
        .action-link { cursor: pointer; &:hover { text-decoration: underline; color: $amz-link-hover; } }
      }
    }

    .item-price-col {
      width: 100px; text-align: right;
      .price-text { font-size: 18px; font-weight: 700; color: $amz-text-primary; }
    }
  }

  .cart-footer-subtotal {
    text-align: right;
    padding-top: 10px;
    .subtotal-text { font-size: 18px; }
    .subtotal-price { font-weight: 700; }
  }
}

/* 右侧侧边栏 */
.cart-right-section {
  width: 300px;
  flex-shrink: 0;

  .amz-card {
    background: #fff;
    padding: 20px;
    margin-bottom: 20px;
  }

  .checkout-card {
    .subtotal-box { margin-bottom: 20px; }
    .subtotal-row { font-size: 18px; line-height: 1.4; margin-bottom: 10px; display: block; }
    .subtotal-value { font-weight: 700; }
    .gift-check { font-size: 13px; margin-bottom: 10px; }
    
    .checkout-btn {
      width: 100%;
      height: 36px;
      font-size: 14px;
      border-radius: 8px;
    }
  }
  
  .recommend-card {
    h4 { font-size: 14px; margin: 0 0 10px 0; }
    .rec-item {
      display: flex; gap: 10px;
      .rec-info {
        font-size: 13px;
        .link { color: $amz-link; margin-bottom: 4px; line-height: 1.2; }
        .price { color: $amz-price-red; font-weight: 700; margin-bottom: 4px; }
        .amz-btn-xs { padding: 0 6px; height: 22px; font-size: 11px; }
      }
    }
  }
}

/* 按钮通用 */
.amz-btn {
  display: inline-flex; align-items: center; justify-content: center; height: 32px; padding: 0 15px; border-radius: 8px; font-size: 13px; cursor: pointer; box-shadow: 0 2px 5px rgba(15,17,17,.15); border: 1px solid; transition: all 0.1s;
  &.amz-btn-primary { background-color: #FFD814; border-color: #FCD200; color: $amz-text-primary; &:hover { background-color: #F7CA00; } }
  &.amz-btn-secondary { background-color: #FFF; border-color: $amz-border; color: $amz-text-primary; &:hover { background-color: #F7FAFA; } }
}

/* 响应式 */
@media (max-width: 992px) {
  .cart-main-grid { flex-direction: column-reverse; }
  .cart-right-section { width: 100%; }
  .cart-item-row {
    .item-price-col { display: none; }
    .item-details .item-title-row .mobile-price { display: block; }
    .item-image { width: 100px; height: 100px; }
  }
}
</style>