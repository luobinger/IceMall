<template>
  <div class="home-container">
    <!-- 1. 顶部轮播 Banner -->
    <div class="banner-section">
       <el-carousel height="350px" arrow="always">
        <el-carousel-item v-for="item in banners" :key="item.id">
            <div class="banner-content" :style="{ backgroundImage: `url(${item.bg})` }">
                <div class="banner-text">
                    <h1>{{ item.title }}</h1>
                    <p>{{ item.sub }}</p>
                    <el-button type="primary" size="large" @click="$router.push('/mall')">立即选购</el-button>
                </div>
            </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 2. 分类卡片区 (模拟 Amazon 首页的四宫格风格) -->
    <div class="category-section">
        <el-row :gutter="20">
            <el-col :span="6" v-for="card in categories" :key="card.title">
                <!-- 使整个卡片可点击，跳转到对应分类 -->
                <el-card shadow="hover" class="cat-card" @click="goToCategory(card.title)">
                    <h3>{{ card.title }}</h3>
                    <img :src="card.img" class="cat-img"/>
                    <el-link type="primary" :underline="false" class="cat-link">查看更多</el-link>
                </el-card>
            </el-col>
        </el-row>
    </div>

    <!-- 3. 横幅广告 -->
    <div class="promo-bar">
        <span>Prime 会员专享 | 满 200 减 30</span>
    </div>

    <!-- 4. 为您推荐 (商品流) -->
    <div class="rec-section">
        <div class="section-header">
            <h3>为您推荐的商品</h3>
            <el-link type="primary" href="/mall">浏览所有商品</el-link>
        </div>
        <div class="rec-list">
             <!-- 使用真实的商品数据 -->
             <el-card v-for="item in recommendedGoods" :key="item.id" class="mini-goods" shadow="hover" @click="goToDetail(item.id)">
                 <el-image :src="item.cover" class="goods-img" fit="cover" />
                 <div class="info">
                     <div class="price">¥{{ item.price }}</div>
                     <div class="name">{{ item.name }}</div>
                 </div>
             </el-card>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getGoodsListApi } from '../../api/goods'
import type { Goods, GoodsParams } from '../../types/goods'

const router = useRouter()

// 生成模拟 Banner 数据
const generateBanners = () => {
  return [
    { 
      id: 1, 
      title: '年终数码大促', 
      sub: '低至 5 折起，抢完即止', 
      bg: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop' 
    },
    { 
      id: 2, 
      title: '家居生活节', 
      sub: '打造温馨舒适的小窝', 
      bg: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&h=400&fit=crop' 
    },
    { 
      id: 3, 
      title: '服装鞋帽新品上市', 
      sub: '潮流时尚，尽在眼前', 
      bg: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=1200&h=400&fit=crop' 
    },
    { 
      id: 4, 
      title: '食品饮料特惠', 
      sub: '品质生活从美食开始', 
      bg: 'https://images.unsplash.com/photo-1521017914631-fce94df1bbb8?w=1200&h=400&fit=crop' 
    },
    { 
      id: 5, 
      title: '书籍音像精选', 
      sub: '知识与娱乐的完美结合', 
      bg: 'https://images.unsplash.com/photo-1507842072343-583f20270319?w=1200&h=400&fit=crop' 
    }
  ]
}

// 生成模拟分类数据
const generateCategories = () => {
  const categories = [
    { title: '电子产品', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=400&fit=crop' },
    { title: '服装鞋帽', img: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=400&fit=crop' },
    { title: '家居用品', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&h=400&fit=crop' },
    { title: '食品饮料', img: 'https://images.unsplash.com/photo-1521017914631-fce94df1bbb8?w=500&h=400&fit=crop' },
    { title: '书籍音像', img: 'https://images.unsplash.com/photo-1507842072343-583f20270319?w=500&h=400&fit=crop' },
    { title: '美妆护肤', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&h=400&fit=crop' },
    { title: '运动户外', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=400&fit=crop' },
    { title: '母婴产品', img: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=500&h=400&fit=crop' }
  ]
  return categories
}

// 推荐商品
const recommendedGoods = ref<Goods[]>([])

// 获取推荐商品
const fetchRecommendedGoods = async () => {
  try {
    const params: GoodsParams = { page: 1, pageSize: 6 }
    const res: any = await getGoodsListApi(params)
    recommendedGoods.value = res.data.list
  } catch (error) {
    console.error('获取推荐商品失败:', error)
  }
}

const banners = ref(generateBanners())
const categories = ref(generateCategories())

const goToDetail = (id: number) => {
  router.push(`/goods/${id}`)
}

// 修改跳转方法，跳转到商品分类页面
const goToCategory = (category: string) => {
  router.push(`/goods-category/${encodeURIComponent(category)}`)
}

onMounted(() => {
  fetchRecommendedGoods()
})
</script>

<style scoped lang="scss">
.home-container {
    /* 模拟 Amazon 的背景色 */
    background-color: var(--amz-bg-gray); 
    min-height: 100%;
}

/* Banner */
.banner-section {
    position: relative;
    margin-bottom: 20px; /* 移除负边距，改为正常间距 */
    z-index: 1;
    .banner-content {
        height: 100%;
        background-size: cover;
        background-position: center;
        display: flex;
        align-items: center;
        justify-content: center;
        .banner-text {
            text-align: center;
            color: #fff;
            h1 { font-size: 3rem; margin-bottom: 10px; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
            p { font-size: 1.5rem; margin-bottom: 20px; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
        }
    }
}

/* Categories */
.category-section {
    padding: 0 20px;
    position: relative;
    z-index: 2;
    margin-bottom: 20px;
    
    .cat-card {
        height: 380px;
        display: flex;
        flex-direction: column;
        cursor: pointer;
        transition: box-shadow 0.3s, transform 0.3s;
        h3 { margin: 0 0 10px 0; font-size: 20px; }
        .cat-img { width: 100%; height: 280px; object-fit: cover; margin-bottom: 10px; }
        .cat-link { align-self: flex-start; }
        &:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.18);
          transform: translateY(-6px) scale(1.03);
        }
    }
    @media (max-width: 900px) {
      .cat-card { height: 260px; .cat-img { height: 140px; } }
    }
    @media (max-width: 600px) {
      .cat-card { height: 180px; h3{font-size:16px;} .cat-img { height: 80px; } }
    }
}

/* Promo Bar */
.promo-bar {
    background: #fff;
    margin: 20px;
    padding: 20px;
    text-align: center;
    border: 1px solid #ddd;
    color: var(--amz-price);
    font-weight: bold;
    font-size: 18px;
}

/* Recommendations */
.rec-section {
    padding: 0 20px 40px 20px;
    .section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; background: #fff; padding: 10px 20px;}
    .rec-list {
        display: flex; gap: 20px; overflow-x: auto; padding-bottom: 10px;
        .mini-goods {
            min-width: 200px;
            cursor: pointer;
            transition: box-shadow 0.3s, transform 0.3s;
            &:hover {
              box-shadow: 0 4px 16px rgba(0,0,0,0.18);
              transform: translateY(-6px) scale(1.03);
            }
            .goods-img { height: 150px; display: block; transition: filter 0.3s; }
            .info { padding: 10px; text-align: center; }
            .price { color: var(--amz-price); font-weight: bold; font-size: 16px; }
            .name { font-size: 12px; color: #333; margin-top: 5px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        }
        @media (max-width: 900px) {
          .mini-goods { min-width: 120px; .goods-img{height:80px;} }
        }
        @media (max-width: 600px) {
          .mini-goods { min-width: 80px; .goods-img{height:40px;} }
        }
    }
}
</style>