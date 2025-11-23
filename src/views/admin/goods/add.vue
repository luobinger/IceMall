<template>
  <div class="page-container">
    <!-- 顶部导航/标题区 -->
    <div class="page-header">
      <div class="header-left">
        <el-button @click="cancel" circle icon="ArrowLeft" class="back-btn" />
        <div class="title-block">
          <h2 class="page-title">{{ isEdit ? '编辑商品' : '创建新商品' }}</h2>
          <span class="sub-title">{{ isEdit ? '修改现有商品信息' : '填写下方信息以添加库存' }}</span>
        </div>
      </div>
      <div class="header-right">
        <el-button @click="cancel" class="custom-btn">取消</el-button>
        <el-button type="primary" @click="submit" :loading="loading" class="custom-btn primary-btn">
          <el-icon class="el-icon--left"><Check /></el-icon>
          {{ isEdit ? '保存变更' : '立即发布' }}
        </el-button>
      </div>
    </div>

    <el-form :model="form" label-position="top" class="main-form">
      <el-row :gutter="24">
        <!-- 左侧：主要信息区 -->
        <el-col :xs="24" :lg="16">
          <div class="tech-card">
            <div class="card-header">
              <span class="header-icon"><el-icon><GoodsIcon /></el-icon></span>
              <h3>基本信息</h3>
            </div>
            
            <el-form-item label="商品名称" required>
              <el-input 
                v-model="form.name" 
                placeholder="请输入商品名称，例如：iPhone 15 Pro Max" 
                class="tech-input"
                size="large"
              />
            </el-form-item>

            <el-form-item label="商品描述">
              <el-input 
                type="textarea" 
                v-model="form.description" 
                placeholder="请输入详细的商品描述..." 
                :rows="6" 
                class="tech-textarea"
                resize="none"
              />
            </el-form-item>
          </div>

          <!-- 图片上传占位区域 (视觉增强) -->
          <div class="tech-card">
            <div class="card-header">
              <span class="header-icon"><el-icon><Picture /></el-icon></span>
              <h3>商品图片</h3>
            </div>
            <div class="upload-area">
              <el-upload
                class="avatar-uploader"
                action="#"
                :show-file-list="false"
                drag
              >
                <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                <div class="el-upload__text">
                  拖拽图片到此处 或 <em>点击上传</em>
                </div>
              </el-upload>
            </div>
          </div>
        </el-col>

        <!-- 右侧：配置区 -->
        <el-col :xs="24" :lg="8">
          <!-- 上架状态 -->
          <div class="tech-card status-card">
            <div class="card-header">
              <span class="header-icon"><el-icon><Operation /></el-icon></span>
              <h3>发布状态</h3>
            </div>
            <div class="status-control">
              <div class="status-text">
                <span>商品状态</span>
                <el-tag :type="form.status ? 'success' : 'info'" effect="dark" size="small">
                  {{ form.status ? '销售中' : '已下架' }}
                </el-tag>
              </div>
              <el-switch 
                v-model="form.status" 
                active-text="上架" 
                inactive-text="下架" 
                inline-prompt
                style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
              />
            </div>
          </div>

          <!-- 分类设置 -->
          <div class="tech-card">
            <div class="card-header">
              <span class="header-icon"><el-icon><Menu /></el-icon></span>
              <h3>归属分类</h3>
            </div>
            <el-form-item required style="margin-bottom: 0;">
              <el-select 
                v-model="form.category" 
                placeholder="选择分类" 
                size="large"
                class="tech-select"
                style="width: 100%"
              >
                <el-option label="电子产品" value="电子产品" />
                <el-option label="服装鞋帽" value="服装鞋帽" />
                <el-option label="家居用品" value="家居用品" />
                <el-option label="食品饮料" value="食品饮料" />
                <el-option label="书籍音像" value="书籍音像" />
              </el-select>
            </el-form-item>
          </div>

          <!-- 价格与库存 -->
          <div class="tech-card">
            <div class="card-header">
              <span class="header-icon"><el-icon><Money /></el-icon></span>
              <h3>定价与库存</h3>
            </div>
            
            <el-form-item label="销售价格 (元)" required>
              <el-input-number 
                v-model="form.price" 
                :min="0" 
                :step="10" 
                controls-position="right"
                class="full-width-number"
                size="large"
              />
            </el-form-item>
            
            <el-form-item label="当前库存" required style="margin-bottom: 0;">
              <el-input-number 
                v-model="form.stock" 
                :min="0" 
                controls-position="right"
                class="full-width-number"
                size="large"
              />
            </el-form-item>
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { 
  Check, 
  Goods as GoodsIcon, 
  Picture, 
  UploadFilled, 
  Operation, 
  Menu, 
  Money 
} from '@element-plus/icons-vue'
import { addGoodsApi, updateGoodsApi, getGoodsDetailApi } from '../../../api/goods'
import type { Goods } from '../../../types/goods'

const router = useRouter()
const route = useRoute()
const isEdit = ref(false)
const loading = ref(false)

const form = reactive<Omit<Goods, 'id' | 'sales' | 'rating' | 'createTime'>>({ 
  name: '', 
  category: '', 
  price: 0, 
  stock: 0, 
  description: '', 
  status: 1,
  cover: ''
})

const loadGoodsDetail = async () => {
  const id = route.params.id
  if (id) {
    isEdit.value = true
    try {
      const res: any = await getGoodsDetailApi(Number(id))
      if (res.data) {
        Object.assign(form, res.data)
      }
    } catch (error) {
      ElMessage.error('加载商品失败' as any)
    }
  }
}

const submit = async () => {
  if (!form.name) return ElMessage.warning('请填写商品名称' as any)
  if (!form.category) return ElMessage.warning('请选择商品分类' as any)
  
  loading.value = true
  try {
    if (isEdit.value) {
      await updateGoodsApi(Number(route.params.id), form)
      ElMessage.success('修改成功' as any)
    } else {
      await addGoodsApi(form)
      ElMessage.success('添加成功' as any)
    }
    setTimeout(() => router.push('/goods-manage'), 500)
  } catch (error) {
    ElMessage.error((isEdit.value ? '修改失败' : '添加失败') as any)
  } finally {
    loading.value = false
  }
}

const cancel = () => {
  router.back()
}

onMounted(loadGoodsDetail)
</script>

<style scoped lang="scss">
$bg-color: #f4f7fc;
$card-bg: #ffffff;
$primary-color: #667eea;
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

.page-container {
  min-height: 100vh;
  background-color: $bg-color;
  padding: 24px;
  font-family: 'Inter', sans-serif;
}

/* 顶部 Header 样式 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: rgba(255,255,255,0.5);
  backdrop-filter: blur(10px);
  padding: 16px 24px;
  border-radius: 16px;
  border: 1px solid rgba(255,255,255,0.8);

  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;

    .back-btn {
      border: none;
      background: #fff;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      color: #606266;
      &:hover { color: $primary-color; transform: translateX(-2px); }
    }

    .title-block {
      display: flex;
      flex-direction: column;
      .page-title { font-size: 20px; font-weight: 700; color: #2c3e50; margin: 0; }
      .sub-title { font-size: 12px; color: #909399; margin-top: 4px; }
    }
  }

  .header-right {
    display: flex;
    gap: 12px;
  }
}

/* 卡片通用样式 */
.tech-card {
  background: $card-bg;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0,0,0,0.02);
  transition: transform 0.2s;

  &:hover {
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.06);
  }

  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f2f5;
    gap: 12px;

    .header-icon {
      background: rgba(102, 126, 234, 0.1);
      color: $primary-color;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    h3 { margin: 0; font-size: 16px; font-weight: 600; color: #2c3e50; }
  }
}

/* 表单控件自定义 */
:deep(.el-form-item__label) {
  font-weight: 600;
  color: #4a5568;
}

.tech-input :deep(.el-input__wrapper),
.tech-textarea :deep(.el-textarea__inner),
.tech-select :deep(.el-input__wrapper),
.full-width-number :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #e2e8f0 inset;
  border-radius: 8px;
  padding: 8px 12px;
  transition: all 0.3s;

  &:hover { box-shadow: 0 0 0 1px #cbd5e0 inset; }
  &.is-focus { box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2) inset, 0 0 0 1px $primary-color inset; }
}

.full-width-number {
  width: 100%;
}

/* 状态卡片 */
.status-control {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
  padding: 16px;
  border-radius: 12px;

  .status-text {
    display: flex;
    flex-direction: column;
    gap: 6px;
    span { font-size: 14px; font-weight: 500; }
  }
}

/* 图片上传美化 */
.upload-area {
  :deep(.el-upload-dragger) {
    border: 2px dashed #e2e8f0;
    border-radius: 12px;
    background: #f8fafc;
    transition: all 0.3s;
    
    &:hover {
      border-color: $primary-color;
      background: rgba(102, 126, 234, 0.02);
    }
  }
  .el-icon--upload { color: #a0aec0; margin-bottom: 10px; }
}

/* 按钮美化 */
.custom-btn {
  border-radius: 8px;
  font-weight: 500;
  padding: 10px 20px;
  
  &.primary-btn {
    background: $primary-gradient;
    border: none;
    box-shadow: 0 4px 14px rgba(102, 126, 234, 0.4);
    transition: all 0.3s;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }
  }
}

/* 响应式适配 */
@media (max-width: 992px) {
  .page-container { padding: 16px; }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    .header-right { width: 100%; justify-content: flex-end; }
  }
}
</style>