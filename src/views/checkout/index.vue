<template>
  <div class="checkout-container">
    <div class="page-header">
      <h2>订单确认</h2>
    </div>

    <el-row :gutter="20">
      <!-- 左侧：收货地址 & 商品列表 -->
      <el-col :span="16">
        <!-- 收货地址选择 -->
        <el-card shadow="hover" class="section-card">
          <template #header>
            <div class="section-title">
              <span>1. 收货地址</span>
            </div>
          </template>
          <div class="address-section">
            <div class="address-list">
              <div 
                v-for="addr in addressList" 
                :key="addr.id" 
                :class="['address-item', { active: selectedAddressId === addr.id }]"
                @click="selectedAddressId = addr.id"
              >
                <div class="address-info">
                  <div class="address-header">
                    <span class="name">{{ addr.name }}</span>
                    <span class="phone">{{ addr.phone }}</span>
                  </div>
                  <div class="address-detail">{{ addr.detail }}</div>
                </div>
                <el-radio :model-value="selectedAddressId" :label="addr.id" />
              </div>
            </div>
            <el-button link type="primary" @click="showAddressDialog">+ 新增地址</el-button>
          </div>
        </el-card>

        <!-- 配送方式选择 -->
        <el-card shadow="hover" class="section-card">
          <template #header>
            <div class="section-title">
              <span>2. 配送方式</span>
            </div>
          </template>
          <div class="shipping-section">
            <el-radio-group v-model="selectedShipping">
              <div class="shipping-option">
                <el-radio label="standard">
                  <span class="option-title">标准配送</span>
                  <span class="option-desc">预计 3-5 天送达，免运费</span>
                </el-radio>
              </div>
              <div class="shipping-option">
                <el-radio label="express">
                  <span class="option-title">快速配送</span>
                  <span class="option-desc">预计 1-2 天送达，运费 ¥10</span>
                </el-radio>
              </div>
            </el-radio-group>
          </div>
        </el-card>

        <!-- 商品清单 -->
        <el-card shadow="hover" class="section-card">
          <template #header>
            <div class="section-title">
              <span>3. 订单商品</span>
            </div>
          </template>
          <div class="items-section">
            <div v-for="item in cartStore.items" :key="item.id" class="item-row">
              <img :src="item.cover" :alt="item.name" class="item-img" />
              <div class="item-details">
                <h4 class="item-name">{{ item.name }}</h4>
                <p class="item-meta">数量：{{ item.count }} × ¥{{ item.price }}/件</p>
              </div>
              <div class="item-subtotal">¥{{ (item.price * item.count).toFixed(2) }}</div>
            </div>
          </div>
        </el-card>

        <!-- 备注 -->
        <el-card shadow="hover" class="section-card">
          <template #header>
            <div class="section-title">
              <span>4. 订单备注</span>
            </div>
          </template>
          <el-input 
            v-model="orderRemark" 
            type="textarea" 
            rows="3"
            placeholder="请输入订单备注（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-card>
      </el-col>

      <!-- 右侧：订单汇总 -->
      <el-col :span="8">
        <el-card shadow="hover" class="summary-card">
          <template #header>
            <div class="card-header">
              <span>订单汇总</span>
            </div>
          </template>
          
          <div class="summary-section">
            <div class="summary-item">
              <span>商品小计:</span>
              <span class="amount">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
            </div>
            <el-divider />
            
            <div class="summary-item">
              <span>配送费:</span>
              <span class="amount">¥{{ shippingFee.toFixed(2) }}</span>
            </div>
            <el-divider />
            
            <div class="summary-total">
              <span>订单合计:</span>
              <span class="total-amount">¥{{ orderTotal.toFixed(2) }}</span>
            </div>
            
            <el-button 
              type="primary" 
              size="large" 
              class="submit-btn"
              @click="submitOrder"
              :loading="submitting"
            >
              提交订单
            </el-button>
            
            <el-button 
              @click="$router.back()"
              style="width: 100%; margin-top: 8px;"
            >
              返回购物车
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增地址对话框 -->
    <el-dialog v-model="addressDialogVisible" title="新增地址" width="500px">
      <el-form :model="newAddress" label-width="80px">
        <el-form-item label="收货人" required>
          <el-input v-model="newAddress.name" placeholder="请输入收货人名称" />
        </el-form-item>
        <el-form-item label="电话" required>
          <el-input v-model="newAddress.phone" placeholder="请输入电话号码" />
        </el-form-item>
        <el-form-item label="详细地址" required>
          <el-input v-model="newAddress.detail" type="textarea" rows="3" placeholder="请输入详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addressDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addNewAddress">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../store/carts'
import { ElMessage } from 'element-plus'

const router = useRouter()
const cartStore = useCartStore()

const selectedAddressId = ref(1)
const selectedShipping = ref('standard')
const orderRemark = ref('')
const submitting = ref(false)
const addressDialogVisible = ref(false)

let nextAddressId = 3
const addressList = ref([
  { id: 1, name: '张三', phone: '13800138000', detail: '北京市朝阳区科技园 A 座 1001 室' },
  { id: 2, name: '李四', phone: '13900139000', detail: '上海市浦东新区软件园 B 座 2001 室' }
])

const newAddress = reactive({
  name: '',
  phone: '',
  detail: ''
})

const shippingFee = computed(() => {
  return selectedShipping.value === 'express' ? 10 : 0
})

const orderTotal = computed(() => {
  return cartStore.totalPrice + shippingFee.value
})

onMounted(() => {
  if (cartStore.items.length === 0) {
    ElMessage.warning('购物车为 空，请先添加商品' as any)
    router.push('/cart')
  }
})

const addNewAddress = () => {
  if (!newAddress.name || !newAddress.phone || !newAddress.detail) {
    ElMessage.warning('请填写完 整信息' as any)
    return
  }
  
  addressList.value.push({
    id: nextAddressId++,
    name: newAddress.name,
    phone: newAddress.phone,
    detail: newAddress.detail
  })
  
  const newAddr = addressList.value[addressList.value.length - 1]
  if (newAddr) {
    selectedAddressId.value = newAddr.id
  }
  ElMessage.success('地址添加成功' as any)
  
  newAddress.name = ''
  newAddress.phone = ''
  newAddress.detail = ''
  addressDialogVisible.value = false
}

const showAddressDialog = () => {
  addressDialogVisible.value = true
}

const submitOrder = async () => {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址' as any)
    return
  }
  
  submitting.value = true
  
  try {
    // 模拟提交订单
    await new Promise(r => setTimeout(r, 1000))
    
    ElMessage.success('订单提交成功！' as any)
    
    // 清空购物车
    cartStore.clearCart()
    
    // 跳转到订单详情或我的订单
    setTimeout(() => {
      router.push('/my-orders')
    }, 1000)
  } catch (error) {
    ElMessage.error('订单提交 失败，请重试' as any)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped lang="scss">
.checkout-container {
    max-width: 1200px;
    margin: 0 auto;
    
    .page-header {
        margin-bottom: 24px;
        
        h2 {
            margin: 0;
            font-size: 28px;
            font-weight: 400;
            color: #0f1111;
        }
    }
    
    .section-card {
        margin-bottom: 16px;
        
        :deep(.el-card__header) {
            padding: 12px 20px;
            border-bottom: 1px solid #e9e9e9;
        }
        
        :deep(.el-card__body) {
            padding: 16px 20px;
        }
        
        .section-title {
            font-size: 16px;
            font-weight: 600;
            color: #0f1111;
        }
    }
    
    .address-section {
        .address-list {
            margin-bottom: 16px;
        }
        
        .address-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            border: 2px solid #e9e9e9;
            border-radius: 4px;
            margin-bottom: 12px;
            cursor: pointer;
            transition: all 0.3s;
            
            &:hover {
                border-color: #0066cc;
                background-color: #f0f6ff;
            }
            
            &.active {
                border-color: #0066cc;
                background-color: #f0f6ff;
            }
            
            .address-info {
                flex: 1;
                
                .address-header {
                    display: flex;
                    gap: 16px;
                    margin-bottom: 4px;
                    
                    .name {
                        font-weight: 600;
                        color: #0f1111;
                    }
                    
                    .phone {
                        color: #565959;
                        font-size: 14px;
                    }
                }
                
                .address-detail {
                    color: #565959;
                    font-size: 14px;
                }
            }
        }
    }
    
    .shipping-section {
        .shipping-option {
            margin-bottom: 12px;
            
            :deep(.el-radio) {
                display: flex;
                align-items: center;
                width: 100%;
                height: 60px;
                padding: 12px 16px;
                border: 2px solid #e9e9e9;
                border-radius: 4px;
                cursor: pointer;
                
                &:hover {
                    border-color: #0066cc;
                }
                
                .el-radio__input {
                    margin-right: 12px;
                }
                
                .option-title {
                    font-weight: 600;
                    color: #0f1111;
                    display: block;
                }
                
                .option-desc {
                    color: #565959;
                    font-size: 13px;
                    display: block;
                    margin-top: 4px;
                }
            }
        }
    }
    
    .items-section {
        .item-row {
            display: flex;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #e9e9e9;
            gap: 12px;
            
            &:last-child {
                border-bottom: none;
            }
            
            .item-img {
                width: 80px;
                height: 80px;
                object-fit: cover;
                border: 1px solid #e9e9e9;
                border-radius: 4px;
            }
            
            .item-details {
                flex: 1;
                
                .item-name {
                    margin: 0 0 4px;
                    font-size: 14px;
                    font-weight: 500;
                    color: #0066cc;
                }
                
                .item-meta {
                    margin: 0;
                    font-size: 13px;
                    color: #565959;
                }
            }
            
            .item-subtotal {
                font-size: 15px;
                font-weight: 600;
                color: #d97706;
                min-width: 100px;
                text-align: right;
            }
        }
    }
    
    .summary-card {
        position: sticky;
        top: 20px;
        
        :deep(.el-card__header) {
            padding: 12px 20px;
            border-bottom: 1px solid #e9e9e9;
        }
        
        :deep(.el-card__body) {
            padding: 16px 20px;
        }
        
        .card-header {
            font-size: 16px;
            font-weight: 600;
            color: #0f1111;
        }
        
        .summary-section {
            .summary-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 14px;
                color: #565959;
                
                .amount {
                    font-weight: 600;
                    color: #0f1111;
                }
            }
            
            .summary-total {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 16px;
                font-weight: 700;
                color: #0f1111;
                margin-bottom: 16px;
                
                .total-amount {
                    color: #d97706;
                    font-size: 20px;
                }
            }
            
            .submit-btn {
                width: 100%;
                height: 40px;
                font-size: 15px;
                font-weight: 600;
            }
        }
    }
}
</style>
