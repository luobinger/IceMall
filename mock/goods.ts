// mock/goods.ts
import { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'
const { Random } = Mock

// 真实图片 URL 池
const imagePool = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1521017914631-fce94df1bbb8?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1507842072343-583f20270319?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1505272776311-0c02dc3fbf87?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1523432335684-37898b6baf30?w=200&h=200&fit=crop'
]

// 生成 50 条模拟数据
const goodsList: any[] = []
for (let i = 0; i < 50; i++) {
  goodsList.push({
    id: i + 1,
    name: Random.title(3, 6) + ' ' + Random.word(),
    description: Random.cparagraph(1, 3),
    price: Random.integer(50, 2000),
    stock: Random.integer(0, 500),
    cover: imagePool[i % imagePool.length],
    status: i % 5 === 0 ? 0 : 1, // 0下架 1上架
    createTime: Random.date('yyyy-MM-dd HH:mm:ss')
  })
}
export default [
  // 获取商品列表 (带分页)
  {
    url: '/api/goods/list',
    method: 'get',
    response: ({ query }: any) => {
      const { page = 1, pageSize = 10, keyword = '' } = query
      // 过滤
      const mockList = goodsList.filter(item => {
        if (keyword && item.name.indexOf(keyword) === -1) return false
        return true
      })
      // 分页
      const pageList = mockList.filter((item, index) => index < Number(pageSize) * Number(page) && index >= Number(pageSize) * (Number(page) - 1))
      
      return {
        code: 200,
        message: 'success',
        data: {
          total: mockList.length,
          list: pageList
        }
      }
    }
  },
  // 新增商品
  {
    url: '/api/goods/add',
    method: 'post',
    response: () => ({ code: 200, message: '添加成功', data: null })
  },
  // 删除商品
  {
    url: '/api/goods/delete',
    method: 'delete',
    response: () => ({ code: 200, message: '删除成功', data: null })
  }
] as MockMethod[]