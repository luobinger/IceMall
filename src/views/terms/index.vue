<template>
  <div class="legal-page">
    <div class="legal-container">
      <!-- 左侧侧边栏导航 -->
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

      <!-- 右侧正文内容 -->
      <main class="legal-content">
        <div class="doc-header">
          <h1>使用条款</h1>
          <p class="last-updated">最后更新日期：2024年1月1日</p>
        </div>

        <div class="doc-body">
          <p class="intro">
            欢迎您使用 Amazon Admin 商城服务。请仔细阅读以下条款，这些条款构成您与我们之间的法律协议。
          </p>

          <section v-for="section in sections" :key="section.id" :id="section.id" class="text-section">
            <h2>{{ section.title }}</h2>
            <!-- 使用 v-html 渲染富文本内容 -->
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

const activeSection = ref('acceptance')

// 将原本散乱的 HTML 结构化为数据，便于渲染侧边栏和正文
const sections = ref([
  {
    id: 'acceptance',
    title: '接受条款',
    content: `
      <p>欢迎您使用我们的服务。本使用条款（"条款"）构成您与我们之间的法律协议，约束您对本网站和相关服务的使用。通过访问或使用我们的服务，即表示您同意遵守这些条款。</p>
    `
  },
  {
    id: 'description',
    title: '服务描述',
    content: `
      <p>我们通过互联网提供电子商务平台服务，允许用户浏览商品、下单购买、管理订单等。我们保留在任何时间修改或终止部分或全部服务的权利，恕不另行通知。</p>
    `
  },
  {
    id: 'account',
    title: '用户账户',
    content: `
      <h3>账户注册</h3>
      <p>使用某些服务可能需要您注册账户。您同意提供准确、完整和最新的信息，并在信息发生变化时及时更新。</p>
      <h3>账户安全</h3>
      <p>您有责任维护账户信息的机密性，并对您账户下发生的所有活动负责。如发现任何未经授权的使用，请立即通知我们。</p>
    `
  },
  {
    id: 'products',
    title: '商品和价格',
    content: `
      <p>我们尽最大努力确保商品信息和价格的准确性，但不保证完全无误。商品价格可能随时变更，恕不另行通知。如有错误，我们保留取消订单的权利。</p>
    `
  },
  {
    id: 'orders',
    title: '订单和支付',
    content: `
      <p>下单即表示您向我们发出购买商品的要约。我们有权接受或拒绝任何订单。订单确认不代表交易完成，只有在商品发货后交易才算完成。</p>
      <p>您需在下单时提供有效的支付方式，并授权我们从该账户扣款。</p>
    `
  },
  {
    id: 'delivery',
    title: '配送和退货',
    content: `
      <h3>配送</h3>
      <p>我们将在合理时间内处理并配送您的订单。配送时间可能因商品、库存和目的地而异。</p>
      <h3>退货政策</h3>
      <p>我们提供7天无理由退货服务（部分商品除外）。退货商品需保持原包装和完好状态。详情请参阅我们的退货政策。</p>
    `
  },
  {
    id: 'conduct',
    title: '用户行为规范',
    content: `
      <p>您同意在使用服务时不会：</p>
      <ul>
        <li>违反任何适用法律或法规</li>
        <li>侵犯他人知识产权或其他权利</li>
        <li>传输病毒或恶意代码</li>
        <li>干扰或破坏服务的正常运行</li>
        <li>使用自动化手段大量访问服务</li>
      </ul>
    `
  },
  {
    id: 'ip',
    title: '知识产权',
    content: `
      <p>本网站包含的文本、图形、标识、按钮图标、图像、音频剪辑等均是我们或其内容提供商的财产，受版权、商标和其他法律保护。</p>
    `
  },
  {
    id: 'disclaimer',
    title: '免责声明',
    content: `
      <p>服务按"现状"和"可用"状态提供，不附带任何明示或暗示的保证。我们不保证服务将满足您的所有要求或不间断、无错误地运行。</p>
    `
  },
  {
    id: 'liability',
    title: '责任限制',
    content: `
      <p>在法律允许的最大范围内，我们不对任何间接、附带、特殊、后果性或惩罚性损害负责，包括利润损失、数据丢失、业务中断等。</p>
    `
  },
  {
    id: 'indemnity',
    title: '赔偿',
    content: `
      <p>您同意赔偿并使我们免受因您违反本条款或使用服务而引起的任何索赔、损失、费用或损害。</p>
    `
  },
  {
    id: 'changes',
    title: '条款变更',
    content: `
      <p>我们保留随时修改本条款的权利。修改后的条款将在网站上发布，继续使用服务即表示您接受修改后的条款。</p>
    `
  },
  {
    id: 'law',
    title: '适用法律',
    content: `
      <p>本条款受中华人民共和国法律管辖，不考虑法律冲突原则。任何争议应提交至我们所在地有管辖权的法院解决。</p>
    `
  },
  {
    id: 'contact',
    title: '联系我们',
    content: `
      <p>如对本使用条款有任何疑问，请通过以下方式联系我们：</p>
      <p>电子邮箱：<a href="mailto:terms@icemall.com">terms@icemall.com</a></p>
      <p>客服电话：400-123-4567</p>
    `
  }
])

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) {
    const offset = 80 // 预留顶部 Header 的高度
    const bodyRect = document.body.getBoundingClientRect().top
    const elementRect = el.getBoundingClientRect().top
    const elementPosition = elementRect - bodyRect
    const offsetPosition = elementPosition - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
    // 立即设置 active 状态
    activeSection.value = id
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 滚动监听：更新侧边栏高亮
const handleScroll = () => {
  const scrollPosition = window.scrollY + 100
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
$amz-blue: #007185;
$amz-orange: #c45500;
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
  width: 240px;
  flex-shrink: 0;
  
  .toc-box {
    position: sticky;
    top: 100px; /* 随页面滚动悬浮 */
    padding-left: 16px;
    border-left: 2px solid #e7e7e7;

    h3 {
      font-size: 13px;
      text-transform: uppercase;
      color: #666;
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
            margin-left: -19px; /* 视觉上让 active 的条覆盖左边框 */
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
      color: #0f1111;
    }

    .last-updated {
      font-size: 13px;
      color: #565959;
    }
  }

  .doc-body {
    .intro {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 30px;
      color: #0f1111;
    }

    .text-section {
      margin-bottom: 40px;
      scroll-margin-top: 80px; /* 配合锚点跳转偏移 */

      h2 {
        font-size: 20px;
        color: #0f1111;
        margin-bottom: 16px;
        padding-bottom: 4px;
        font-weight: 700;
      }

      /* 处理 v-html 内部样式 */
      :deep(.text-block) {
        font-size: 15px;
        line-height: 1.6;
        color: #333;

        h3 {
            font-size: 16px;
            margin: 20px 0 8px;
            color: #0f1111;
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