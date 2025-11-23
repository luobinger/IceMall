// @ts-ignore
import Mock from 'mockjs'
import type { Goods, GoodsParams } from '../types/goods'

// Mock数据存储
let mockGoodsStore: Goods[] = []

// 商品名称列表
const productNames = {
  '电子产品': ['iPhone 15 Pro Max', '华为 Mate 60 Pro', 'iPad Air', '华为平板 M6', '小米 14 Ultra', '真无线蓝牙耳机', '智能手表', '移动电源 30000mAh', '充电器 65W', '数据线 2米'],
  '服装鞋帽': ['男士商务西装', '女性牛仔裤', '运动T恤', '跑步鞋', '休闲板鞋', '冬季羽绒服', '棉质卫衣', '牛仔外套', '短裤', '棒球帽'],
  '家居用品': ['床上四件套', '台灯护眼', '拖地机', '垃圾桶', '挂钩粘钩', '台面收纳盒', '浴室防滑垫', '毛巾架', '镜子', '装饰画'],
  '食品饮料': ['咖啡豆 250g', '蜂蜜 500ml', '坚果混合装', '酸奶 180ml', '牛奶盒装', '巧克力礼盒', '茶叶 100g', '果汁饮料', '饼干', '零食混合'],
  '书籍音像': ['三体科幻系列', '活着 余华', '解忧杂货店', '人间失格', '活法 稻盛和夫', '十年一品温如言', '岛上书店', '摆渡人', '沉默的病人', '我们仨']
}

const imageUrls: string[] = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop'
]

// 生成模拟商品数据
const generateMockGoods = (): Goods[] => {
  const categories = ['电子产品', '服装鞋帽', '家居用品', '食品饮料', '书籍音像']
  const goodsList: Goods[] = []
  let idCounter = 1
  
  // 为每个分类生成10条数据，总共50条
  categories.forEach(category => {
    const categoryNames = productNames[category as keyof typeof productNames]
    for (let i = 0; i < 10; i++) {
      const nameIndex = Math.floor(Math.random() * categoryNames.length)
      const name = categoryNames[nameIndex] || '默认商品名称'
      
      const goodsItem: Goods = {
        id: idCounter++,
        name: name,
        description: `这是一款优质的${category}商品，品质保证，假一赔十。${Mock.Random.cparagraph(1, 2)}`,
        price: Mock.Random.integer(50, 2000),
        stock: Mock.Random.integer(0, 500),
        cover: imageUrls[Math.floor(Math.random() * imageUrls.length)]!,
        category: category,
        sales: Mock.Random.integer(0, 1000),
        rating: (Math.random() * 2 + 3).toFixed(1),
        status: Math.random() > 0.1 ? 1 : 0, // 90%上架 10%下架
        createTime: Mock.Random.date('yyyy-MM-dd HH:mm:ss')
      }
      
      goodsList.push(goodsItem)
    }
  })
  
  return goodsList
}

// 初始化Mock数据存储
if (mockGoodsStore.length === 0) {
  mockGoodsStore = generateMockGoods()
}

export const getGoodsListApi = (params: GoodsParams) => {
  // 使用Mock数据而不是真实API
  
  // 过滤
  let filteredGoods = mockGoodsStore
  
  // 根据关键词过滤
  if (params.keyword) {
    filteredGoods = filteredGoods.filter(item => item.name.includes(params.keyword!))
  }
  
  // 根据分类过滤
  if (params.category) {
    filteredGoods = filteredGoods.filter(item => item.category === params.category)
  }
  
  // 分页
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const paginatedGoods = filteredGoods.slice(start, end)
  
  return Promise.resolve({
    code: 200,
    data: {
      total: filteredGoods.length,
      list: paginatedGoods
    }
  })
}

export const addGoodsApi = (data: Omit<Goods, 'id' | 'sales' | 'rating' | 'createTime'>) => {
  // 模拟添加商品
  const maxId = mockGoodsStore.length > 0 ? Math.max(...mockGoodsStore.map(g => g.id)) : 0
  const newGood: Goods = {
    id: maxId + 1,
    ...data,
    sales: 0,
    rating: '5',
    createTime: new Date().toLocaleString()
  }
  mockGoodsStore.unshift(newGood)
  return Promise.resolve({
    code: 200,
    message: '添加成功',
    data: newGood
  })
}

export const deleteGoodsApi = (id: number) => {
  // 模拟删除商品
  mockGoodsStore = mockGoodsStore.filter(item => item.id !== id)
  return Promise.resolve({
    code: 200,
    message: '删除成功',
    data: null
  })
}

export const updateGoodsApi = (id: number, data: Partial<Goods>) => {
  // 模拟更新商品
  const index = mockGoodsStore.findIndex(item => item.id === id)
  if (index !== -1) {
    mockGoodsStore[index] = {
      ...mockGoodsStore[index],
      ...data
    } as Goods
  }
  return Promise.resolve({
    code: 200,
    message: '更新成功',
    data: null
  })
}

export const getGoodsDetailApi = (id: number) => {
  // 模拟获取商品详情
  const good = mockGoodsStore.find(item => item.id === id)
  return Promise.resolve({
    code: 200,
    data: good || null
  })
}