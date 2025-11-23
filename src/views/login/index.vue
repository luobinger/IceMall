<template>
  <div class="auth-layout">
    <!-- 品牌 Logo -->
    <div class="brand-header">
      <span class="logo-text">Amazon</span>
      <span class="logo-sub">Admin</span>
      <div class="logo-smile"></div>
    </div>

    <!-- 登录卡片 -->
    <div class="auth-card">
      <h2>登录</h2>
      
      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="username">电子邮箱或手机号</label>
          <input 
            id="username"
            v-model="form.username" 
            type="text" 
            class="amz-input"
            placeholder="请输入账号"
            required
          />
        </div>

        <div class="form-group">
          <div class="label-row">
            <label for="password">密码</label>
            <a href="#" class="forgot-link">忘记密码？</a>
          </div>
          <input 
            id="password"
            v-model="form.password" 
            type="password" 
            class="amz-input"
            placeholder="请输入密码"
            required
          />
        </div>

        <button type="submit" class="amz-btn-primary" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>

        <!-- 开发者提示 (仅演示用) -->
        <div class="dev-tips">
          <div class="tip-icon">i</div>
          <div class="tip-content">
            <p><strong>管理员:</strong> admin / 123456</p>
            <p><strong>普通用户:</strong> user / 123456</p>
          </div>
        </div>

        <div class="legal-text">
          登录即表示您同意 Amazon Admin 的 <a href="#" @click.prevent="$router.push('/conditions')">使用条件</a> 和 <a href="#" @click.prevent="$router.push('/privacy')">隐私声明</a>。
        </div>
      </form>
      
      <div class="divider-section">
        <div class="divider-line"></div>
        <span class="divider-text">Amazon 新用户？</span>
        <div class="divider-line"></div>
      </div>

      <button type="button" class="amz-btn-secondary" @click="goToRegister">
        创建您的 Amazon 账户
      </button>
    </div>

    <!-- 底部链接 -->
    <div class="footer-links">
      <a href="#" @click.prevent="$router.push('/conditions')">使用条件</a>
      <a href="#" @click.prevent="$router.push('/privacy')">隐私声明</a>
      <a href="#" @click.prevent="$router.push('/help')">帮助</a>
      <span class="copyright">© 1996-2024, Amazon.com, Inc. or its affiliates</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useUserStore } from '../../store/user'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { LoginCredentials } from '../../types/user'

const store = useUserStore()
const router = useRouter()
const loading = ref(false)
const form = reactive<LoginCredentials>({ username: '', password: '' })

const submit = async () => {
    if(!form.username || !form.password) {
        ElMessage.warning('请输入完整的账号和密码' as any)
        return
    }
    
    loading.value = true
    try {
        // 模拟网络延迟，增加交互真实感
        await new Promise(resolve => setTimeout(resolve, 600))
        await store.login(form)
        ElMessage.success('登录成功' as any)
        router.push('/')
    } catch(e: any) {
        ElMessage.error((e.message || '登录失败，请检查账号密码') as any)
    } finally {
        loading.value = false
    }
}

const goToRegister = () => {
  router.push('/register')
}
</script>

<style scoped lang="scss">
/* 亚马逊风格配色变量 */
$amz-border: #d5d9d9;
$amz-bg-white: #ffffff;
$text-primary: #111;
$text-secondary: #565959;
$link-color: #0066c0;
$focus-color: #e77600;
$focus-shadow: rgba(228, 121, 17, 0.5);

.auth-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #fff;
  padding-top: 20px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

/* 顶部 Logo */
.brand-header {
  margin-bottom: 18px;
  position: relative;
  text-align: center;
  
  .logo-text {
    font-size: 28px;
    font-weight: 700;
    color: #000;
    letter-spacing: -1px;
  }
  
  .logo-sub {
    font-size: 14px;
    color: $text-secondary;
    margin-left: 4px;
  }

  .logo-smile {
    position: absolute;
    bottom: 2px;
    left: 2px;
    width: 100%;
    height: 20px;
    border-bottom: 3px solid #ff9900;
    border-radius: 50%;
    z-index: -1;
  }
}

/* 登录卡片 */
.auth-card {
  width: 100%;
  max-width: 350px;
  padding: 20px 26px;
  border: 1px solid $amz-border;
  border-radius: 8px;
  background-color: $amz-bg-white;
  /* 增加微弱阴影提升现代感 */
  box-shadow: 0 4px 10px rgba(0,0,0,0.04);

  h2 {
    font-weight: 400;
    font-size: 28px;
    margin-bottom: 20px;
    color: $text-primary;
    line-height: 1.2;
  }

  .form-group {
    margin-bottom: 14px;

    label {
      display: block;
      font-weight: 700;
      font-size: 13px;
      margin-bottom: 4px;
      color: $text-primary;
    }

    .label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .forgot-link {
        font-size: 13px;
        color: $link-color;
        text-decoration: none;
        &:hover { text-decoration: underline; color: #c45500; }
      }
    }

    .amz-input {
      width: 100%;
      padding: 8px 10px;
      font-size: 13px;
      line-height: normal;
      border: 1px solid #a6a6a6;
      border-radius: 3px;
      box-sizing: border-box;
      outline: none;
      background-color: #fff;
      transition: all 0.2s;

      &:focus {
        border-color: $focus-color;
        box-shadow: 0 0 3px 2px $focus-shadow;
      }
    }
  }

  .legal-text {
    font-size: 12px;
    margin-top: 18px;
    line-height: 1.5;
    color: $text-primary;
    
    a {
      color: $link-color;
      text-decoration: none;
      &:hover { text-decoration: underline; color: #c45500; }
    }
  }
}

/* 按钮体系 */
.amz-btn-primary {
  width: 100%;
  margin-top: 6px;
  height: 31px;
  background: linear-gradient(to bottom, #f7dfa5, #f0c14b);
  border: 1px solid;
  border-color: #a88734 #9c7e31 #846a29;
  border-radius: 3px;
  color: #111;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 1px 0 rgba(255,255,255,.4) inset;
  
  &:hover:not(:disabled) {
    background: linear-gradient(to bottom, #f5d78e, #eeb933);
  }
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
}

.amz-btn-secondary {
  width: 100%;
  height: 31px;
  background: linear-gradient(to bottom, #f7f8fa, #e7e9ec);
  border: 1px solid;
  border-color: #adb1b8 #a2a6ac #8d9096;
  border-radius: 3px;
  color: #111;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 1px 0 rgba(255,255,255,.6) inset;
  
  &:hover {
    background: linear-gradient(to bottom, #e7eaf0, #d9dce1);
  }
}

/* 分割线区域 */
.divider-section {
  margin: 24px 0 14px;
  display: flex;
  align-items: center;
  position: relative;
  
  .divider-line {
    flex: 1;
    height: 1px;
    background-color: #e7e7e7;
  }
  
  .divider-text {
    padding: 0 8px;
    font-size: 12px;
    color: #767676;
  }
}

/* 开发者提示框美化 */
.dev-tips {
  margin-top: 16px;
  padding: 10px;
  background: #f0f4f8;
  border: 1px solid #cce5ff;
  border-radius: 4px;
  display: flex;
  gap: 10px;
  align-items: flex-start;

  .tip-icon {
    width: 16px;
    height: 16px;
    background: #007185;
    color: #fff;
    border-radius: 50%;
    text-align: center;
    line-height: 16px;
    font-size: 11px;
    font-family: serif;
    font-style: italic;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .tip-content {
    font-size: 12px;
    color: $text-secondary;
    p {
      margin: 0;
      line-height: 1.4;
    }
    strong {
      color: $text-primary;
    }
  }
}

/* 底部版权 */
.footer-links {
  margin-top: 26px;
  padding-bottom: 20px;
  text-align: center;
  background: linear-gradient(to bottom, #fff, #fcfcfc);
  width: 100%;
  border-top: 1px solid #e7e7e7;
  padding-top: 20px;

  a {
    font-size: 11px;
    color: $link-color;
    margin: 0 10px;
    text-decoration: none;
    &:hover { text-decoration: underline; color: #c45500; }
  }
  
  .copyright {
    display: block;
    margin-top: 10px;
    font-size: 11px;
    color: #999;
  }
}

/* 响应式 */
@media (max-width: 400px) {
  .auth-card {
    border: none;
    box-shadow: none;
    padding: 0 16px;
  }
  .footer-links { display: none; }
}
</style>