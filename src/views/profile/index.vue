<template>
  <div class="amazon-layout">
    <div class="profile-container">
      
      <!-- 面包屑导航 -->
      <div class="page-header">
        <nav class="breadcrumbs">
          <span>您的账户</span>
          <span class="separator">›</span>
          <span class="current">个人资料与设置</span>
        </nav>
        <h1>您的账户</h1>
      </div>

      <el-row :gutter="24">
        <!-- 左侧：侧边栏 (宽度调整为占据约 20%-25%) -->
        <el-col :xs="24" :sm="8" :md="6" :lg="5" :xl="5">
          <div class="amz-card user-profile-box">
            <div class="user-header">
              <div class="avatar-wrapper">
                <el-avatar :size="80" :src="userStore.userInfo.avatar" icon="UserFilled" />
              </div>
              <div class="user-identity">
                <h2 class="username">{{ userStore.userInfo.username }}</h2>
                <div class="membership-badge">
                  <span class="badge-text">{{ userStore.role === 'admin' ? '管理员' : 'Prime 会员' }}</span>
                </div>
              </div>
            </div>
            
            <div class="user-details-list">
              <div class="detail-row">
                <span class="label">ID:</span>
                <span class="value">{{ userStore.userInfo.id }}</span>
              </div>
              <div class="detail-row">
                <span class="label">手机:</span>
                <span class="value">{{ userStore.userInfo.mobile || '未绑定' }}</span>
              </div>
            </div>
          </div>

          <!-- 侧边栏菜单 -->
          <div class="amz-card side-menu">
            <h3 class="menu-title">快捷菜单</h3>
            <ul class="menu-list">
              <li :class="{ active: activeTab === 'account' }" @click="activeTab = 'account'">登录与安全</li>
              <li :class="{ active: activeTab === 'address' }" @click="activeTab = 'address'">收货地址</li>
              <li :class="{ active: activeTab === 'favorites' }" @click="activeTab = 'favorites'">心愿单</li>
              <li>我的订单</li>
              <li>浏览历史</li>
            </ul>
          </div>
        </el-col>

        <!-- 右侧：主要内容区 (宽度调整为占据约 75%-80%) -->
        <el-col :xs="24" :sm="16" :md="18" :lg="19" :xl="19">
          <div class="amz-card main-content-box">
            <!-- 这里的Tabs头部隐藏，通过左侧菜单或内部逻辑控制，或者保留Tabs头部但样式更简洁 -->
            <el-tabs v-model="activeTab" class="amz-tabs">
              
              <!-- Tab 1: 登录与安全 -->
              <el-tab-pane label="登录与安全" name="account">
                <div class="tab-content-wrapper">
                  <div class="section-header">
                    <h3>登录与安全</h3>
                    <p class="sub-header">管理您的姓名、电子邮件和手机号码</p>
                  </div>
                  
                  <div class="form-container">
                    <el-form :model="form" label-position="top" class="amz-form">
                      <el-form-item label="用户名">
                        <el-input v-model="form.username" disabled class="amz-input readonly" />
                        <div class="form-tip">如需修改用户名请联系客服</div>
                      </el-form-item>
                      
                      <el-form-item label="电子邮箱">
                        <div class="input-with-action">
                          <el-input v-model="form.email" class="amz-input" />
                        </div>
                      </el-form-item>
                      
                      <el-form-item label="手机号码">
                         <div class="input-with-action">
                          <el-input v-model="form.mobile" class="amz-input" />
                        </div>
                      </el-form-item>
                      
                      <el-form-item style="margin-top: 32px;">
                        <button class="amz-btn amz-btn-primary" @click.prevent="handleUpdate">保存更改</button>
                      </el-form-item>
                    </el-form>
                  </div>
                </div>
              </el-tab-pane>

              <!-- Tab 2: 收货地址 -->
              <el-tab-pane label="收货地址" name="address">
                <div class="tab-content-wrapper">
                  <div class="address-header">
                    <div>
                      <h3>收货地址</h3>
                      <p class="sub-header">管理您的收货地址，结账时可直接选择</p>
                    </div>
                    <button class="amz-btn amz-btn-secondary" @click="showAddAddressDialog">
                      <el-icon style="vertical-align: middle; margin-right: 4px"><Plus /></el-icon>
                      新增地址
                    </button>
                  </div>

                  <!-- 地址卡片网格布局 (比表格更好看) -->
                  <div class="address-grid">
                    <!-- 新增地址卡片 (作为第一个) -->
                    <div class="address-card add-new" @click="showAddAddressDialog">
                      <el-icon class="plus-icon"><Plus /></el-icon>
                      <span>添加新地址</span>
                    </div>

                    <div v-for="addr in addressList" :key="addr.id" class="address-card">
                      <div class="addr-content">
                        <div class="addr-name">{{ addr.name }}</div>
                        <div class="addr-detail">{{ addr.detail }}</div>
                        <div class="addr-phone">电话: {{ addr.phone }}</div>
                      </div>
                      <div class="addr-actions">
                        <span class="text-link" @click="editAddress(addr)">编辑</span>
                        <span class="separator">|</span>
                        <span class="text-link" @click="deleteAddress(addr.id)">删除</span>
                      </div>
                    </div>
                  </div>
                </div>
              </el-tab-pane>

              <!-- Tab 3: 心愿单 -->
              <el-tab-pane label="心愿单" name="favorites">
                <div class="tab-content-wrapper">
                  <div class="section-header">
                     <h3>您的心愿单</h3>
                  </div>

                  <div v-if="favorites.length === 0" class="empty-state">
                    <el-empty description="心愿单是空的" />
                    <button class="amz-btn amz-btn-primary" @click="$router.push('/mall')">继续购物</button>
                  </div>
                  
                  <div v-else class="wishlist-container">
                    <div v-for="item in favorites" :key="item.id" class="wishlist-item">
                      <div class="item-image-box">
                        <img :src="item.cover" :alt="item.name" />
                      </div>
                      <div class="item-info">
                        <h4 class="product-title" @click="goToProduct(item.id)">{{ item.name }}</h4>
                        <div class="product-meta">
                          <span class="category-tag">{{ item.category }}</span>
                        </div>
                        <div class="stock-status">
                          <span v-if="item.stock > 0" class="in-stock">有货</span>
                          <span v-else class="out-of-stock">暂时缺货</span>
                        </div>
                      </div>
                      <div class="item-price-col">
                        <div class="price-row">
                          <span class="currency">¥</span>
                          <span class="price-whole">{{ Math.floor(item.price) }}</span>
                          <span class="price-fraction">{{ (item.price % 1).toFixed(2).substring(1) }}</span>
                        </div>
                      </div>
                      <div class="item-actions-col">
                         <button class="amz-btn amz-btn-primary amz-btn-block" @click="goToProduct(item.id)">
                           加入购物车
                         </button>
                         <button class="amz-btn amz-btn-secondary amz-btn-block" @click="removeFavorite(item.id)">
                           删除
                         </button>
                      </div>
                    </div>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-col>
      </el-row>

      <!-- 弹窗 -->
      <el-dialog 
        v-model="addressDialogVisible" 
        :title="isEditingAddress ? '编辑地址' : '添加新地址'" 
        width="500px"
        class="amz-dialog"
      >
        <el-form :model="addressForm" label-position="top" class="amz-form">
          <el-form-item label="收货人姓名" required>
            <el-input v-model="addressForm.name" class="amz-input" />
          </el-form-item>
          <el-form-item label="手机号码" required>
            <el-input v-model="addressForm.phone" class="amz-input" />
          </el-form-item>
          <el-form-item label="详细地址" required>
            <el-input v-model="addressForm.detail" class="amz-input" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <button class="amz-btn amz-btn-secondary" @click="addressDialogVisible = false">取消</button>
            <button class="amz-btn amz-btn-primary" @click="saveAddress">保存地址</button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../../store/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const userStore = useUserStore()
const activeTab = ref('account')
const favorites = ref<any[]>([])

const form = reactive({
  username: userStore.userInfo.username,
  email: userStore.userInfo.email,
  mobile: userStore.userInfo.mobile
})

let addressId = 3
const addressList = ref([
  { id: 1, name: '张三', phone: '13800138000', detail: '北京市朝阳区科技园 A 座 1201 室' },
  { id: 2, name: '李四', phone: '13900139000', detail: '上海市浦东新区软件园 3 号楼 5 层' },
  { id: 3, name: '王五', phone: '13600000000', detail: '深圳市南山区粤海街道 88 号' }
])

const addressDialogVisible = ref(false)
const isEditingAddress = ref(false)
const addressForm = reactive({
  name: '',
  phone: '',
  detail: ''
})
let editingAddressId: number | null = null

const loadFavorites = () => {
  const mockData = [
    { id: 101, name: 'Sony WH-1000XM5 无线降噪耳机 - 黑色', category: '电子数码', price: 2399.00, stock: 10, sales: 500, cover: 'https://via.placeholder.com/150' },
    { id: 102, name: 'Kindle Paperwhite 5 (第十一代) - 8GB', category: '阅读设备', price: 998.50, stock: 5, sales: 1200, cover: 'https://via.placeholder.com/150' },
    { id: 103, name: 'Logitech MX Master 3S 无线鼠标', category: '办公外设', price: 599.00, stock: 0, sales: 300, cover: 'https://via.placeholder.com/150' }
  ]
  const stored = localStorage.getItem('favorites')
  favorites.value = stored ? JSON.parse(stored) : mockData
}

const removeFavorite = (goodsId: number) => {
  favorites.value = favorites.value.filter(item => item.id !== goodsId)
  localStorage.setItem('favorites', JSON.stringify(favorites.value))
  ElMessage.success('已移除' as any)
}

const goToProduct = (goodsId: number) => {
  console.log('Go to', goodsId)
}

const handleUpdate = async () => {
  try {
    setTimeout(() => {
        ElMessage.success('保存成功' as any)
        userStore.userInfo.email = form.email
        userStore.userInfo.mobile = form.mobile
    }, 500)
  } catch (error) {
    ElMessage.error('更新失败' as any)
  }
}

const showAddAddressDialog = () => {
  isEditingAddress.value = false
  Object.assign(addressForm, { name: '', phone: '', detail: '' })
  editingAddressId = null
  addressDialogVisible.value = true
}

const editAddress = (row: any) => {
  isEditingAddress.value = true
  Object.assign(addressForm, row)
  editingAddressId = row.id
  addressDialogVisible.value = true
}

const saveAddress = () => {
  if (!addressForm.name || !addressForm.phone || !addressForm.detail) {
    ElMessage.warning('请填写完整信息' as any)
    return
  }
  if (isEditingAddress.value && editingAddressId) {
    const index = addressList.value.findIndex(a => a.id === editingAddressId)
    if (index !== -1) Object.assign(addressList.value[index]!, addressForm)
    ElMessage.success('地址已更新' as any)
  } else {
    addressList.value.push({ id: ++addressId, ...addressForm })
    ElMessage.success('地址已添加' as any)
  }
  addressDialogVisible.value = false
}

const deleteAddress = (id: number) => {
  ElMessageBox.confirm('确定要删除此地址吗？', '确认', { type: 'warning' })
    .then(() => {
      addressList.value = addressList.value.filter(a => a.id !== id)
      ElMessage.success('删除成功' as any)
    })
    .catch(() => {})
}

onMounted(() => {
  loadFavorites()
})
</script>

<style scoped lang="scss">
$amz-bg: #EAEDED;
$amz-white: #FFFFFF;
$amz-text-primary: #0F1111;
$amz-text-secondary: #565959;
$amz-link: #007185;
$amz-link-hover: #C7511F;
$amz-border: #D5D9D9;
$amz-price-red: #B12704;

.amazon-layout {
  background-color: $amz-bg;
  min-height: 100vh;
  padding-bottom: 60px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.profile-container {
  max-width: 1480px; /* 增加宽度至 1480px */
  margin: 0 auto;
  padding: 14px 20px;

  .page-header {
    margin-bottom: 16px;
    .breadcrumbs {
      font-size: 12px;
      color: $amz-text-secondary;
      margin-bottom: 4px;
      .separator { margin: 0 4px; }
      .current { color: $amz-price-red; }
    }
    h1 {
      font-size: 28px;
      font-weight: 400;
      color: $amz-text-primary;
      margin: 0;
    }
  }

  /* 通用卡片 */
  .amz-card {
    background: $amz-white;
    border: 1px solid $amz-border;
    border-radius: 8px;
    margin-bottom: 20px;
    overflow: hidden;
  }

  /* 左侧：用户信息 */
  .user-profile-box {
    .user-header {
      background-color: #F0F2F2;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      border-bottom: 1px solid $amz-border;
      
      .avatar-wrapper { margin-bottom: 10px; }
      .username { font-size: 18px; margin: 0 0 5px; color: $amz-text-primary; }
      .badge-text { font-size: 12px; background: #FFF; border: 1px solid #ddd; padding: 2px 8px; border-radius: 10px; color: $amz-text-secondary;}
    }
    .user-details-list {
      padding: 15px 20px;
      .detail-row {
        display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px;
        .label { color: $amz-text-secondary; }
      }
    }
  }

  /* 左侧：菜单 */
  .side-menu {
    .menu-title { font-size: 16px; padding: 15px 20px 10px; margin: 0; color: $amz-text-primary; }
    .menu-list {
      list-style: none; padding: 0; margin: 0;
      li {
        padding: 10px 20px; font-size: 14px; color: $amz-text-primary; cursor: pointer; border-left: 3px solid transparent;
        &:hover { background-color: #F0F2F2; color: $amz-link; }
        &.active { font-weight: 700; border-left-color: #E47911; background-color: #F7FAFA; }
      }
    }
  }

  /* 右侧：主内容 */
  .main-content-box {
    min-height: 600px;
    padding: 0; /* 让 tabs 占满 */

    /* 隐藏 Element Tabs 默认的头部下划线，改用亚马逊风格 */
    :deep(.el-tabs__header) {
      margin: 0;
      background: #F0F2F2;
      border-bottom: 1px solid $amz-border;
      padding: 0 24px;
    }
    :deep(.el-tabs__item) {
      font-size: 14px; font-weight: 700; color: $amz-text-secondary; height: 48px; line-height: 48px;
      &.is-active { color: $amz-text-primary; border-bottom: 3px solid #E47911; }
    }
    :deep(.el-tabs__content) { overflow: visible; }

    .tab-content-wrapper {
      padding: 32px 40px; /* 增加内边距 */
      
      .section-header {
        margin-bottom: 24px;
        h3 { font-size: 24px; font-weight: 400; margin: 0 0 4px; }
        .sub-header { color: $amz-text-secondary; margin: 0; font-size: 14px; }
      }
    }
  }

  /* 表单样式优化 - 限制宽度 */
  .form-container {
    max-width: 500px; /* 限制表单最大宽度，防止在大屏上太丑 */
  }

  .amz-form {
    :deep(.el-form-item__label) { font-weight: 700; color: $amz-text-primary; padding-bottom: 2px; }
    .form-tip { font-size: 12px; color: $amz-text-secondary; margin-top: 4px; }
  }

  /* 地址卡片网格系统 */
  .address-header {
    display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px;
    h3 { margin: 0 0 4px; font-size: 24px; font-weight: 400; }
  }
  
  .address-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 24px;

    .address-card {
      border: 1px solid $amz-border; border-radius: 8px; padding: 20px; height: 200px;
      display: flex; flex-direction: column; justify-content: space-between;
      transition: all 0.2s;
      
      &:hover { border-color: #007185; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
      
      /* 添加地址按钮 */
      &.add-new {
        border-style: dashed; border-width: 2px; align-items: center; justify-content: center; cursor: pointer; color: $amz-text-secondary;
        .plus-icon { font-size: 32px; color: #ddd; margin-bottom: 10px; }
        &:hover { border-color: #007185; .plus-icon { color: #007185; } color: #007185; }
      }

      .addr-content {
        .addr-name { font-weight: 700; font-size: 16px; margin-bottom: 8px; }
        .addr-detail { font-size: 14px; line-height: 1.4; color: $amz-text-primary; margin-bottom: 8px; }
        .addr-phone { font-size: 14px; color: $amz-text-secondary; }
      }

      .addr-actions {
        font-size: 13px;
        .text-link { color: $amz-link; cursor: pointer; &:hover { color: $amz-link-hover; text-decoration: underline; } }
        .separator { margin: 0 8px; color: #ccc; }
      }
    }
  }

  /* 心愿单列表 (宽屏优化) */
  .wishlist-container {
    .wishlist-item {
      display: flex; border-bottom: 1px solid #eee; padding: 20px 0; align-items: flex-start;
      &:first-child { padding-top: 0; }
      
      .item-image-box {
        width: 140px; height: 140px; flex-shrink: 0; margin-right: 24px;
        img { width: 100%; height: 100%; object-fit: contain; }
      }
      
      .item-info {
        flex: 1; margin-right: 24px;
        .product-title { font-size: 18px; margin: 0 0 6px; color: $amz-link; cursor: pointer; line-height: 1.3; &:hover { color: $amz-link-hover; text-decoration: underline; } }
        .category-tag { font-size: 12px; background: #eee; padding: 2px 6px; border-radius: 4px; color: #555; }
        .stock-status { margin-top: 8px; font-size: 12px; .in-stock { color: #007600; } .out-of-stock { color: $amz-price-red; } }
      }

      .item-price-col {
        width: 120px; text-align: right; margin-right: 24px; font-weight: 700; color: $amz-price-red;
        .price-row { font-size: 18px; display: flex; justify-content: flex-end; }
        .currency { font-size: 12px; margin-top: 4px; }
        .price-fraction { font-size: 12px; margin-top: 4px; }
      }

      .item-actions-col {
        width: 140px; display: flex; flex-direction: column; gap: 8px;
        .amz-btn-block { width: 100%; justify-content: center; }
      }
    }
  }

  /* 输入框 & 按钮复用 */
  :deep(.amz-input .el-input__wrapper) {
    box-shadow: 0 1px 2px rgba(15,17,17,.15) inset; border: 1px solid #888; padding: 6px 11px;
    &.is-focus { border-color: #007185; box-shadow: 0 0 0 3px rgba(0,113,133,0.2), 0 1px 2px rgba(15,17,17,.15) inset; }
  }
  .amz-input.readonly :deep(.el-input__wrapper) { background-color: #F7FAFA; border-color: #D5D9D9; box-shadow: none; }
  
  .amz-btn {
    display: inline-flex; align-items: center; height: 32px; padding: 0 15px; border-radius: 8px; font-size: 13px; cursor: pointer; box-shadow: 0 2px 5px rgba(15,17,17,.15); border: 1px solid; transition: all 0.1s;
    &.amz-btn-primary { background-color: #FFD814; border-color: #FCD200; color: $amz-text-primary; &:hover { background-color: #F7CA00; } }
    &.amz-btn-secondary { background-color: #FFF; border-color: $amz-border; color: $amz-text-primary; &:hover { background-color: #F7FAFA; } }
  }
  .dialog-footer { display: flex; justify-content: flex-end; gap: 10px; }
}

@media (max-width: 992px) {
  .profile-container .wishlist-container .wishlist-item {
    flex-wrap: wrap;
    .item-image-box { width: 100px; height: 100px; }
    .item-info { width: calc(100% - 130px); margin-right: 0; }
    .item-price-col { width: 100%; text-align: left; margin: 10px 0; justify-content: flex-start; .price-row { justify-content: flex-start; } }
    .item-actions-col { width: 100%; flex-direction: row; .amz-btn-block { width: auto; flex: 1; } }
  }
}
</style>