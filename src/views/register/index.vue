<template>
  <div class="auth-layout">
    <!-- 顶部 Logo -->
    <div class="brand-header">
      <span class="logo-text">IceLuo</span>
      <span class="logo-sub">Mall</span>
      <div class="logo-smile"></div>
    </div>

    <!-- 注册卡片 -->
    <div class="auth-card">
      <h2>创建您的账户</h2>
      
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            id="username"
            v-model="form.username" 
            type="text" 
            placeholder="请输入用户名"
            class="amz-input"
            required 
          />
        </div>

        <div class="form-group">
          <label for="email">电子邮箱</label>
          <input 
            id="email"
            v-model="form.email" 
            type="email" 
            placeholder="name@example.com"
            class="amz-input"
            required 
          />
        </div>

        <div class="form-group">
          <label for="password">密码</label>
          <input 
            id="password"
            v-model="form.password" 
            type="password" 
            placeholder="至少 6 位字符"
            class="amz-input"
            required 
          />
          <div class="input-tip"><i class="info-icon">i</i> 密码长度至少为 6 个字符。</div>
        </div>

        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input 
            id="confirmPassword"
            v-model="form.confirmPassword" 
            type="password" 
            class="amz-input"
            required 
          />
        </div>

        <div class="form-group">
          <label>验证码</label>
          <div class="captcha-row">
            <input 
              v-model="form.captcha" 
              type="text" 
              placeholder="输入字符"
              class="amz-input captcha-input"
              required 
            />
            <div class="captcha-img-wrapper" @click="refreshCaptcha" title="点击刷新">
              <img :src="captchaUrl" alt="验证码" />
            </div>
          </div>
        </div>

        <button type="submit" class="amz-btn-primary" :disabled="loading">
          {{ loading ? '注册中...' : '继续' }}
        </button>

        <div v-if="errorMsg" class="error-box">
          <span class="alert-icon">!</span> {{ errorMsg }}
        </div>

        <div class="legal-text">
          注册即表示您同意 Amazon Admin 的 <a href="#" @click.prevent="$router.push('/terms')">使用条件</a> 和 <a href="#" @click.prevent="$router.push('/privacy')">隐私声明</a>。
        </div>
      </form>
      
      <div class="divider-section">
        <div class="divider-line"></div>
        <span class="divider-text">已有账户？</span>
        <div class="divider-line"></div>
      </div>

      <button type="button" class="amz-btn-secondary" @click="$router.push('/login')">
        登录
      </button>
    </div>

    <div class="footer-links">
      <a href="#" @click.prevent="$router.push('/help')">帮助</a>
      <a href="#" @click.prevent="$router.push('/privacy')">隐私声明</a>
      <a href="#" @click.prevent="$router.push('/conditions')">使用条款</a>
      <span class="copyright">© 1996-2024, Amazon.com, Inc. or its affiliates</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { register } from '../../api/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const loading = ref(false);

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captcha: ''
});

const errorMsg = ref('');
// 实际项目中这里的 getCaptcha 需要返回完整 URL
const captchaUrl = ref('https://dummyimage.com/120x40/e0e0e0/555555.png&text=A38Z'); 

function refreshCaptcha() {
  // 模拟刷新：实际需调用 API
  captchaUrl.value = `https://dummyimage.com/120x40/e0e0e0/555555.png&text=${Math.floor(Math.random()*10000)}`;
}

async function handleRegister() {
  errorMsg.value = '';
  if (form.value.password !== form.value.confirmPassword) {
    errorMsg.value = '两次输入的密码不一致';
    return;
  }
  
  loading.value = true;
  try {
    // 模拟 API 调用延迟
    await new Promise(resolve => setTimeout(resolve, 800));
    await register(form.value);
    // 注册成功后显示成功消息并跳转到登录页面
    ElMessage.success('注册成功，请登录' as any);
    router.push('/login');
  } catch (e: any) {
    // 模拟错误展示
    errorMsg.value = e?.message || '注册失败，请稍后重试';
    // refreshCaptcha();
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped lang="scss">
/* 亚马逊风格配色 */
$amz-bg: #ffffff;
$amz-border: #d5d9d9;
$amz-blue-focus: #007185;
$amz-orange-bg: #f0c14b;
$amz-orange-border: #a88734;
$text-primary: #111;
$text-secondary: #565959;
$link-color: #0066c0;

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

/* 注册卡片 */
.auth-card {
  width: 100%;
  max-width: 350px;
  padding: 20px 26px;
  border: 1px solid $amz-border;
  border-radius: 8px;
  background-color: #fff;
  /* 现代感的微弱阴影，非原生亚马逊风格，但更美观 */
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
        border-color: #e77600;
        box-shadow: 0 0 3px 2px rgba(228, 121, 17, 0.5);
      }
    }

    .input-tip {
      font-size: 11px;
      color: $text-primary;
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
      .info-icon {
        display: inline-block;
        width: 12px;
        height: 12px;
        line-height: 12px;
        text-align: center;
        border-radius: 50%;
        border: 1px solid #007185;
        color: #007185;
        font-style: italic;
        font-family: serif;
      }
    }
  }

  /* 验证码区域 */
  .captcha-row {
    display: flex;
    gap: 10px;
    
    .captcha-input {
      flex: 1;
    }
    
    .captcha-img-wrapper {
      width: 100px;
      height: 34px;
      border: 1px solid $amz-border;
      border-radius: 3px;
      cursor: pointer;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #eee;
      
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      &:hover {
        opacity: 0.8;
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

/* 按钮样式 */
.amz-btn-primary {
  width: 100%;
  margin-top: 10px;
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

/* 分割线 */
.divider-section {
  margin: 24px 0 16px;
  display: flex;
  align-items: center;
  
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

/* 错误提示框 */
.error-box {
  margin-top: 14px;
  padding: 10px;
  border: 1px solid #d00;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #f00 inset; /* 内描边增加警示感 */
  background-color: #fff; /* 亚马逊错误框通常是白底红框 */
  font-size: 12px;
  color: $text-primary;
  display: flex;
  align-items: center;
  gap: 8px;

  .alert-icon {
    color: #c40000;
    font-weight: bold;
    font-size: 16px;
  }
}

/* 底部链接 */
.footer-links {
  margin-top: 26px;
  padding-bottom: 20px;
  text-align: center;
  background: linear-gradient(to bottom, #fff, #fcfcfc); /* 到底部的微弱过渡 */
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
  .footer-links {
    display: none;
  }
}
</style>