<template>
  <div class="dashboard-container">
    <!-- 顶部统计卡片 -->
    <el-row :gutter="24" class="card-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="(card, index) in cards" :key="card.title">
        <div class="tech-card" :class="`card-theme-${index}`">
          <div class="card-content">
            <div class="info-area">
              <div class="card-title">{{ card.title }}</div>
              <div class="card-value">
                <span class="currency" v-if="index === 0">¥</span>
                <span class="num">{{ card.value }}</span>
              </div>
              <div class="card-footer">
                <span class="trend-text">
                  <el-icon class="trend-icon"><Top /></el-icon>
                  {{ card.increase }}%
                </span>
                <span class="footer-label">较上月</span>
              </div>
            </div>
            <div class="icon-area">
              <el-icon :size="32">
                <component :is="card.icon" />
              </el-icon>
            </div>
          </div>
          <!-- 装饰性背景光晕 -->
          <div class="card-glow"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <div class="chart-section">
      <div class="chart-header">
        <div class="header-title">
          <el-icon><TrendCharts /></el-icon>
          <span>数据趋势分析</span>
        </div>
        <div class="header-actions">
          <el-radio-group v-model="timeRange" size="small">
            <el-radio-button label="week">本周</el-radio-button>
            <el-radio-button label="month">本月</el-radio-button>
            <el-radio-button label="year">全年</el-radio-button>
          </el-radio-group>
        </div>
      </div>
      <div ref="chartRef" class="echart-container"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, shallowRef, onUnmounted } from 'vue'
// @ts-ignore
import Mock from 'mockjs'
import * as echarts from 'echarts'
import { 
  Money, 
  View, 
  ShoppingCart, 
  User, 
  Top, 
  TrendCharts 
} from '@element-plus/icons-vue'

const chartRef = shallowRef()
const chartInstance = shallowRef()
const timeRange = ref('week')

// 生成带图标和颜色的卡片数据
const cards = ref([
  { 
    title: '总销售额', 
    value: Mock.Random.integer(120000, 180000).toLocaleString(), 
    increase: Mock.Random.integer(10, 30),
    icon: Money
  },
  { 
    title: '总访问量', 
    value: Mock.Random.integer(8000, 15000).toLocaleString(), 
    increase: Mock.Random.integer(5, 20),
    icon: View
  },
  { 
    title: '订单总量', 
    value: Mock.Random.integer(1200, 3000).toLocaleString(), 
    increase: Mock.Random.integer(12, 45),
    icon: ShoppingCart
  },
  { 
    title: '新增用户', 
    value: Mock.Random.integer(500, 1200).toLocaleString(), 
    increase: Mock.Random.integer(8, 15),
    icon: User
  }
])

const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance.value = echarts.init(chartRef.value)
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const data1 = days.map(() => Mock.Random.integer(150, 400))
  const data2 = days.map(() => Mock.Random.integer(100, 300))

  const option = {
    backgroundColor: 'transparent', // 透明背景，适应容器
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#e9e9e9',
      textStyle: { color: '#333' },
      padding: [10, 15],
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: '#5a6be8',
          type: 'dashed'
        }
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    legend: {
      data: ['订单量', '访问量'],
      right: 20,
      top: 0,
      icon: 'circle',
      textStyle: { color: '#666' }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: days,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999', margin: 15 }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#eee'
        }
      },
      axisLabel: { color: '#999' }
    },
    series: [
      {
        name: '订单量',
        type: 'line',
        smooth: true,
        symbol: 'none', // 默认隐藏节点，hover显示
        lineStyle: {
          width: 4,
          shadowColor: 'rgba(90, 107, 232, 0.3)',
          shadowBlur: 10,
          shadowOffsetY: 5
        },
        itemStyle: { color: '#5a6be8' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(90, 107, 232, 0.4)' },
            { offset: 1, color: 'rgba(90, 107, 232, 0.01)' }
          ])
        },
        data: data1
      },
      {
        name: '访问量',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: {
          width: 4,
          shadowColor: 'rgba(56, 203, 137, 0.3)',
          shadowBlur: 10,
          shadowOffsetY: 5
        },
        itemStyle: { color: '#38cb89' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(56, 203, 137, 0.4)' },
            { offset: 1, color: 'rgba(56, 203, 137, 0.01)' }
          ])
        },
        data: data2
      }
    ]
  }
  
  chartInstance.value.setOption(option)
}

// 监听窗口大小改变图表尺寸
const handleResize = () => {
  chartInstance.value?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance.value?.dispose()
})
</script>

<style scoped lang="scss">
/* 变量定义 */
$bg-color: #f4f7fc;
$card-bg: #ffffff;
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$success-gradient: linear-gradient(135deg, #2af598 0%, #009efd 100%);
$warning-gradient: linear-gradient(135deg, #fad961 0%, #f76b1c 100%);
$danger-gradient: linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%);

.dashboard-container {
  padding: 24px;
  background-color: $bg-color;
  min-height: 100vh;
  font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.card-row {
  margin-bottom: 24px;
}

/* 科技感卡片样式 */
.tech-card {
  position: relative;
  background: $card-bg;
  border-radius: 16px;
  padding: 24px;
  height: 140px; /* 固定高度 */
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.5);
  margin-bottom: 20px;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    
    .icon-area {
      transform: scale(1.1) rotate(5deg);
    }
  }

  .card-content {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    height: 100%;
  }

  .info-area {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .card-title {
    font-size: 14px;
    color: #8c9097;
    font-weight: 500;
  }

  .card-value {
    font-size: 28px;
    font-weight: 700;
    color: #2c3e50;
    margin-top: 8px;
    font-family: 'DIN Alternate', sans-serif; /* 数字专用字体 */
    
    .currency {
      font-size: 18px;
      margin-right: 4px;
      font-weight: 500;
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    font-size: 13px;
    gap: 6px;

    .trend-text {
      font-weight: 600;
      display: flex;
      align-items: center;
      background: rgba(76, 175, 80, 0.1);
      color: #4caf50;
      padding: 2px 6px;
      border-radius: 4px;
      
      .trend-icon {
        font-size: 12px;
        margin-right: 2px;
      }
    }

    .footer-label {
      color: #a0aec0;
    }
  }

  /* 图标区域 */
  .icon-area {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    transition: all 0.3s ease;
    
    .el-icon {
      font-size: 28px;
    }
  }

  /* 背景装饰光晕 */
  .card-glow {
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200px;
    height: 200px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.05;
    z-index: 1;
    pointer-events: none;
  }

  /* 卡片主题色配置 */
  &.card-theme-0 {
    .icon-area { background: $primary-gradient; box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4); }
    .card-glow { color: #667eea; }
  }
  &.card-theme-1 {
    .icon-area { background: $success-gradient; box-shadow: 0 8px 20px rgba(42, 245, 152, 0.4); }
    .card-glow { color: #2af598; }
  }
  &.card-theme-2 {
    .icon-area { background: $warning-gradient; box-shadow: 0 8px 20px rgba(247, 107, 28, 0.4); }
    .card-glow { color: #f76b1c; }
  }
  &.card-theme-3 {
    .icon-area { background: $danger-gradient; box-shadow: 0 8px 20px rgba(255, 154, 158, 0.4); }
    .card-glow { color: #ff9a9e; }
  }
}

/* 图表区域样式 */
.chart-section {
  background: $card-bg;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  position: relative;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .header-title {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: 600;
    color: #2c3e50;
    gap: 8px;

    .el-icon {
      color: #5a6be8;
      background: rgba(90, 107, 232, 0.1);
      padding: 6px;
      border-radius: 8px;
    }
  }
}

.echart-container {
  height: 400px;
  width: 100%;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }
  .tech-card {
    margin-bottom: 16px;
  }
  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>