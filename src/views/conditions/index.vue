<template>
  <div class="legal-page">
    <div class="legal-container">
      <!-- 左侧侧边栏导航 -->
      <aside class="legal-sidebar">
        <div class="toc-box">
          <h3>目录导航</h3>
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

      <!-- 右侧正文内容 -->
      <main class="legal-content">
        <div class="doc-header">
          <h1>使用条件</h1>
          <p class="last-updated">最后更新日期：2024年1月1日</p>
        </div>

        <div class="doc-body">
          <p class="intro">
            欢迎您使用 Amazon Admin 服务。在使用我们的服务之前，请仔细阅读以下使用条件。通过访问或使用我们的服务，即表示您同意受这些条件的约束。
          </p>

          <section v-for="section in sections" :key="section.id" :id="section.id" class="text-section">
            <h2>{{ section.title }}</h2>
            <!-- 富文本渲染 -->
            <div class="text-block" v-html="section.content"></div>
            
            <div class="back-top">
              <a href="#" @click.prevent="scrollToTop">回到顶部 <el-icon><Top /></el-icon></a>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Top } from '@element-plus/icons-vue'

const activeSection = ref('eligibility')

// 将内容结构化，便于生成目录和渲染
const sections = ref([
  {
    id: 'eligibility',
    title: '资格要求',
    content: `
      <p>使用我们的服务必须满足以下条件：</p>
      <ul>
        <li>您必须年满18周岁或在法定监护人指导下使用</li>
        <li>您必须具有完全的法律行为能力</li>
        <li>您必须提供真实、准确、完整的注册信息</li>
      </ul>
    `
  },
  {
    id: 'account',
    title: '账户责任',
    content: `
      <p>您对您的账户和密码负有完全责任，并对您账户下发生的所有活动负责。您同意：</p>
      <ul>
        <li>妥善保管账户信息和密码</li>
        <li>不与他人共享账户信息</li>
        <li>在发现任何未经授权的账户使用时立即通知我们</li>
      </ul>
    `
  },
  {
    id: 'content',
    title: '内容使用',
    content: `
      <h3>用户生成内容</h3>
      <p>您在使用服务时发布的内容（如评论、评价等）必须遵守以下规定：</p>
      <ul>
        <li>不得包含虚假或误导性信息</li>
        <li>不得侵犯他人知识产权</li>
        <li>不得包含诽谤、侮辱性或威胁性内容</li>
        <li>不得违反法律法规</li>
      </ul>
      <h3>内容许可</h3>
      <p>通过发布内容，您授予我们非独占的、全球性的、免版税的许可，允许我们使用、复制、修改、分发和展示您的内容。</p>
    `
  },
  {
    id: 'ip',
    title: '知识产权',
    content: `
      <p>服务中包含的所有内容（文本、图形、标识、软件等）均受知识产权法保护。未经我们明确书面同意，您不得：</p>
      <ul>
        <li>复制、分发或修改任何内容</li>
        <li>用于商业目的</li>
        <li>创建衍生作品</li>
      </ul>
    `
  },
  {
    id: 'changes',
    title: '服务变更',
    content: `
      <p>我们保留随时修改、暂停或终止服务的权利，恕不另行通知。我们不对服务的持续可用性做出保证。</p>
    `
  },
  {
    id: 'links',
    title: '第三方链接',
    content: `
      <p>我们的服务可能包含指向第三方网站的链接。这些链接仅为方便提供，不构成我们对这些网站的认可。我们不对第三方网站的内容或隐私实践负责。</p>
    `
  },
  {
    id: 'conduct',
    title: '禁止行为',
    content: `
      <p>您在使用服务时不得从事以下行为：</p>
      <ul>
        <li>试图绕过我们的安全措施</li>
        <li>使用机器人、蜘蛛或其他自动化手段访问服务</li>
        <li>干扰或破坏服务的正常运行</li>
        <li>收集其他用户的个人信息</li>
        <li>进行任何非法活动</li>
      </ul>
    `
  },
  {
    id: 'payment',
    title: '价格和支付',
    content: `
      <p>商品价格如有变更，恕不另行通知。您需在下单时提供有效的支付方式，并授权我们从该账户扣款。我们保留在任何时间拒绝订单的权利。</p>
    `
  },
  {
    id: 'delivery',
    title: '配送和退货',
    content: `
      <p>我们将尽合理努力按时配送商品。配送时间可能因各种因素而有所不同。我们提供退货服务，具体政策请参阅我们的退货政策。</p>
    `
  },
  {
    id: 'disclaimer',
    title: '免责声明',
    content: `
      <p>服务按"现状"提供，不附带任何明示或暗示的保证。我们不保证服务将满足您的所有要求或不间断运行。</p>
    `
  },
  {
    id: 'liability',
    title: '责任限制',
    content: `
      <p>在法律允许的最大范围内，我们不对任何间接、附带、特殊或后果性损害负责，包括但不限于利润损失、商誉损失、数据丢失等。</p>
    `
  },
  {
    id: 'indemnity',
    title: '赔偿',
    content: `
      <p>您同意赔偿并使我们免受因您违反本使用条件或使用服务而引起的任何索赔、损失、费用或损害。</p>
    `
  },
  {
    id: 'updates',
    title: '条款变更',
    content: `
      <p>我们保留随时修改本使用条件的权利。修改后的条件将在网站上发布，继续使用服务即表示您接受修改后的条件。</p>
    `
  },
  {
    id: 'termination',
    title: '终止',
    content: `
      <p>我们可以随时终止或暂停您的账户访问权限，恕不另行通知，原因包括但不限于违反本使用条件。</p>
    `
  },
  {
    id: 'law',
    title: '适用法律',
    content: `
      <p>本使用条件受中华人民共和国法律管辖，不考虑法律冲突原则。任何争议应提交至我们所在地有管辖权的法院解决。</p>
    `
  },
  {
    id: 'contact',
    title: '联系我们',
    content: `
      <p>如对本使用条件有任何疑问，请通过以下方式联系我们：</p>
      <p>电子邮箱：<a href="mailto:conditions@icemall.com">conditions@icemall.com</a></p>
      <p>客服电话：400-123-4567</p>
    `
  }
])

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) {
    const offset = 80 // 预留 Header 高度
    const bodyRect = document.body.getBoundingClientRect().top
    const elementRect = el.getBoundingClientRect().top
    const elementPosition = elementRect - bodyRect
    const offsetPosition = elementPosition - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
    activeSection.value = id
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleScroll = () => {
  const scrollPosition = window.scrollY + 120
  for (const section of sections.value) {
    const element = document.getElementById(section.id)
    if (element && 
        element.offsetTop <= scrollPosition && 
        (element.offsetTop + element.offsetHeight) > scrollPosition) {
      activeSection.value = section.id
      break
    }
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped lang="scss">
/* 亚马逊配色变量 */
$amz-blue: #007185;
$amz-orange: #c45500;
$text-main: #0f1111;
$text-light: #565959;
$bg-color: #ffffff;
$border-color: #d5d9d9;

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

/* 侧边目录栏 */
.legal-sidebar {
  width: 240px;
  flex-shrink: 0;
  
  .toc-box {
    position: sticky;
    top: 100px;
    padding-left: 16px;
    border-left: 2px solid #e7e7e7;

    h3 {
      font-size: 13px;
      text-transform: uppercase;
      color: #555;
      margin-bottom: 14px;
      letter-spacing: 0.5px;
      font-weight: 700;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 10px;

        a {
          text-decoration: none;
          color: $text-light;
          font-size: 14px;
          transition: all 0.2s;
          display: block;
          line-height: 1.4;
          padding: 2px 0;

          &:hover {
            color: $amz-orange;
            text-decoration: underline;
          }
          
          &.active {
            color: $text-main;
            font-weight: 700;
            border-left: 3px solid $amz-blue;
            padding-left: 10px;
            margin-left: -19px;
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
      color: $text-main;
    }

    .last-updated {
      font-size: 13px;
      color: $text-light;
    }
  }

  .doc-body {
    .intro {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 40px;
      color: $text-main;
    }

    .text-section {
      margin-bottom: 40px;
      scroll-margin-top: 80px;

      h2 {
        font-size: 20px;
        color: $text-main;
        margin-bottom: 16px;
        padding-bottom: 4px;
        font-weight: 700;
        position: relative;
        
        /* 亚马逊风格的标题装饰线 */
        &:after {
          content: '';
          display: block;
          width: 40px;
          height: 3px;
          background: #e47911;
          margin-top: 8px;
        }
      }

      /* 富文本内容样式 */
      :deep(.text-block) {
        font-size: 15px;
        line-height: 1.6;
        color: #333;

        h3 {
            font-size: 16px;
            margin: 20px 0 8px;
            color: $text-main;
            font-weight: 700;
        }

        p { margin-bottom: 12px; }
        
        ul { 
          padding-left: 24px; 
          margin-bottom: 16px;
          li { margin-bottom: 6px; }
        }

        a {
            color: $amz-blue;
            text-decoration: none;
            &:hover { text-decoration: underline; color: $amz-orange; }
        }
      }

      .back-top {
        margin-top: 12px;
        a {
          font-size: 12px;
          color: $amz-blue;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          &:hover { text-decoration: underline; color: $amz-orange; }
        }
      }
    }
  }
}

/* 响应式适配 */
@media (max-width: 768px) {
  .legal-container {
    flex-direction: column;
    padding: 20px;
  }
  .legal-sidebar {
    width: 100%;
    margin-bottom: 20px;
    
    .toc-box {
      position: static;
      border-left: none;
      border-bottom: 1px solid #eee;
      padding-bottom: 15px;
      padding-left: 0;
      
      ul {
          display: flex;
          overflow-x: auto;
          gap: 15px;
          padding-bottom: 5px;
          
          li {
              margin-bottom: 0;
              flex-shrink: 0;
              a.active {
                  border-left: none;
                  border-bottom: 2px solid $amz-blue;
                  padding-left: 0;
                  margin-left: 0;
              }
          }
      }
    }
  }
}
</style>