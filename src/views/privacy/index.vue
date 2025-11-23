<template>
  <div class="legal-page">
    <div class="legal-container">
      <!-- 侧边目录导航 -->
      <aside class="legal-sidebar">
        <div class="toc-box">
          <h3>在此页面上</h3>
          <ul>
            <li v-for="section in sections" :key="section.id">
              <a 
                :href="`#${section.id}`" 
                :class="{ active: activeSection === section.id }"
                @click.prevent="scrollTo(section.id)"
              >
                {{ section.title }}
              </a>
            </li>
          </ul>
        </div>
      </aside>

      <!-- 正文内容区 -->
      <main class="legal-content">
        <div class="doc-header">
          <h1>{{ pageTitle }}</h1>
          <p class="last-updated">最近更新时间：2024年12月1日</p>
        </div>

        <div class="doc-body">
          <p class="intro">
            欢迎访问 Amazon Admin 商城。本{{ pageTitle }}说明了我们如何收集、使用和保护您的个人信息以及您使用本网站的条款。使用我们的服务即表示您同意这些条款。
          </p>

          <section v-for="section in sections" :key="section.id" :id="section.id" class="text-section">
            <h2>{{ section.title }}</h2>
            <div class="text-block" v-html="section.content"></div>
            
            <div class="back-top">
              <a href="#" @click.prevent="scrollToTop">回到顶部 ↑</a>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 这里模拟父组件传入的 props，或者根据路由判断是“隐私”还是“使用条件”
const pageTitle = ref('隐私声明')
const activeSection = ref('')

const sections = ref([
  {
    id: 'collection',
    title: '我们收集的个人信息',
    content: `
      <p>我们收集您的个人信息以便提供并不断改进我们的产品和服务。</p>
      <ul>
        <li><strong>您提供给我们的信息：</strong> 我们接收并存储您向我们要使用的服务提供的任何信息。</li>
        <li><strong>自动信息：</strong> 我们自动收集和存储有关您使用我们服务的特定类型的信息，包括您与我们网站内容的交互。</li>
      </ul>
    `
  },
  {
    id: 'usage',
    title: '我们如何使用您的个人信息',
    content: `
      <p>我们使用您的个人信息来运营、提供、开发和改进我们向客户提供的产品和服务。这些目的包括：</p>
      <ul>
        <li>购买和交付产品和服务。</li>
        <li>提供、故障排除和改进 Amazon Admin 服务。</li>
        <li>个性化推荐和广告展示。</li>
        <li>遵守法律义务。</li>
      </ul>
    `
  },
  {
    id: 'sharing',
    title: 'Cookie 和其他标识符',
    content: `
      <p>为了让我们的系统能够识别您的浏览器或设备，并提供和改进 Amazon Admin 服务，我们使用 Cookie 和其他标识符。有关 Cookie 以及我们如何使用它们的更多信息，请阅读我们的 Cookie 声明。</p>
    `
  },
  {
    id: 'security',
    title: '信息的安全性',
    content: `
      <p>我们在设计系统时考虑到了您的安全和隐私。</p>
      <p>我们使用加密协议和软件传输您的个人信息，从而在传输过程中保护您的信息安全。</p>
      <p>防止未经授权访问您的密码以及您的计算机、设备和应用程序对您而言很重要。</p>
    `
  }
])

const scrollTo = (id: string) => {
  activeSection.value = id
  const el = document.getElementById(id)
  if (el) {
    const offset = 80 // 考虑到顶部 header 的高度
    const bodyRect = document.body.getBoundingClientRect().top
    const elementRect = el.getBoundingClientRect().top
    const elementPosition = elementRect - bodyRect
    const offsetPosition = elementPosition - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped lang="scss">
$amz-blue: #007185;
$amz-dark: #232f3e;
$text-main: #333;
$text-light: #555;
$bg-color: #fff;
$border-color: #ddd;

.legal-page {
  background-color: $bg-color;
  min-height: 100vh;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  color: $text-main;
}

.legal-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  display: flex;
  gap: 60px;
}

/* 侧边目录 */
.legal-sidebar {
  width: 250px;
  flex-shrink: 0;
  
  .toc-box {
    position: sticky;
    top: 100px; /* 距离顶部 Header */
    padding-left: 20px;
    border-left: 2px solid #f2f2f2;

    h3 {
      font-size: 14px;
      text-transform: uppercase;
      color: #888;
      margin-bottom: 16px;
      letter-spacing: 1px;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 12px;

        a {
          text-decoration: none;
          color: $text-light;
          font-size: 14px;
          transition: color 0.2s;
          display: block;
          line-height: 1.4;

          &:hover, &.active {
            color: $amz-blue;
            font-weight: 700;
          }
        }
      }
    }
  }
}

/* 正文区域 */
.legal-content {
  flex: 1;
  max-width: 800px;

  .doc-header {
    margin-bottom: 40px;
    border-bottom: 1px solid $border-color;
    padding-bottom: 20px;

    h1 {
      font-size: 32px;
      font-weight: 700;
      margin: 0 0 10px;
    }

    .last-updated {
      font-size: 13px;
      color: #666;
      font-style: italic;
    }
  }

  .doc-body {
    .intro {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 40px;
    }

    .text-section {
      margin-bottom: 50px;

      h2 {
        font-size: 20px;
        color: $text-main;
        margin-bottom: 16px;
        padding-bottom: 8px;
        /* 增加一个小短线装饰 */
        position: relative;
        &:after {
          content: '';
          display: block;
          width: 40px;
          height: 3px;
          background: #e47911; /* Amazon Orange */
          margin-top: 8px;
        }
      }

      :deep(.text-block) {
        font-size: 15px;
        line-height: 1.6;
        color: #333;

        p { margin-bottom: 16px; }
        ul { 
          padding-left: 20px; 
          margin-bottom: 16px;
          li { margin-bottom: 8px; }
        }
      }

      .back-top {
        text-align: right;
        margin-top: 10px;
        a {
          font-size: 12px;
          color: $amz-blue;
          text-decoration: none;
          &:hover { text-decoration: underline; }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .legal-container {
    flex-direction: column;
  }
  .legal-sidebar {
    width: 100%;
    margin-bottom: 30px;
    
    .toc-box {
      position: static;
      border-left: none;
      border-bottom: 1px solid #eee;
      padding-bottom: 20px;
      padding-left: 0;
    }
  }
}
</style>