// @ts-ignore
import Mock from 'mockjs'

export interface OrderParams {
  page: number
  pageSize: number
  status?: number
}

// Mock订单数据存储
let mockOrdersStore: any[] = []

// 生成模拟订单数据
const generateMockOrders = (count: number) => {
  const orderList: any[] = []
  const statuses = [0, 1, 2, 3] // 0待支付 1已支付 2已发货 3已完成
  const statusNames = ['待支付', '已支付', '已发货', '已完成']
  
  for (let i = 0; i < count; i++) {
    const status = Mock.Random.pick(statuses)
    orderList.push({
      id: 'ORDER' + Mock.Random.guid(),
      orderNo: 'NO' + Mock.Random.integer(100000, 999999),
      userId: Mock.Random.integer(1, 100),
      userName: Mock.Random.cname(),
      goodsName: Mock.Random.ctitle(4, 8),
      quantity: Mock.Random.integer(1, 10),
      totalAmount: Mock.Random.integer(100, 5000),
      payAmount: Mock.Random.integer(100, 5000),
      status: status,
      statusName: statusNames[status],
      payTime: status >= 1 ? Mock.Random.date('yyyy-MM-dd HH:mm:ss') : null,
      deliveryTime: status >= 2 ? Mock.Random.date('yyyy-MM-dd HH:mm:ss') : null,
      completeTime: status === 3 ? Mock.Random.date('yyyy-MM-dd HH:mm:ss') : null,
      address: Mock.Random.county(true),
      createTime: Mock.Random.date('yyyy-MM-dd HH:mm:ss'),
      remark: Mock.Random.cparagraph(0, 2)
    })
  }
  return orderList
}

// 初始化Mock订单数据
if (mockOrdersStore.length === 0) {
  mockOrdersStore = generateMockOrders(30)
}

export const getOrderListApi = (params: OrderParams) => {
  // 过滤
  const filteredOrders = params.status !== undefined
    ? mockOrdersStore.filter(order => order.status === params.status)
    : mockOrdersStore

  // 排序（最新的在前）
  const sortedOrders = filteredOrders.sort((a, b) => {
    return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
  })

  // 分页
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const paginatedOrders = sortedOrders.slice(start, end)

  return Promise.resolve({
    code: 200,
    data: {
      total: filteredOrders.length,
      list: paginatedOrders
    }
  })
}

export const addOrderApi = (data: any) => {
  // 模拟添加订单
  const newOrder = {
    id: 'ORDER' + Mock.Random.guid(),
    orderNo: 'NO' + Mock.Random.integer(100000, 999999),
    ...data,
    status: 0,
    statusName: '待支付',
    payTime: null,
    deliveryTime: null,
    completeTime: null,
    createTime: new Date().toLocaleString()
  }
  mockOrdersStore.unshift(newOrder)
  return Promise.resolve({
    code: 200,
    message: '订单创建成功',
    data: newOrder
  })
}

export const deleteOrderApi = (id: string) => {
  // 模拟删除订单
  mockOrdersStore = mockOrdersStore.filter(item => item.id !== id)
  return Promise.resolve({
    code: 200,
    message: '删除成功',
    data: null
  })
}

export const updateOrderApi = (id: string, data: any) => {
  // 模拟更新订单
  const index = mockOrdersStore.findIndex(item => item.id === id)
  if (index !== -1) {
    mockOrdersStore[index] = {
      ...mockOrdersStore[index],
      ...data
    }
  }
  return Promise.resolve({
    code: 200,
    message: '更新成功',
    data: null
  })
}

export const getOrderDetailApi = (id: string) => {
  // 模拟获取订单详情
  const order = mockOrdersStore.find(item => item.id === id)
  return Promise.resolve({
    code: 200,
    data: order || null
  })
}

// 模拟支付订单
export const payOrderApi = (id: string) => {
  const index = mockOrdersStore.findIndex(item => item.id === id)
  if (index !== -1) {
    mockOrdersStore[index].status = 1
    mockOrdersStore[index].statusName = '已支付'
    mockOrdersStore[index].payTime = new Date().toLocaleString()
  }
  return Promise.resolve({
    code: 200,
    message: '支付成功',
    data: null
  })
}

// 模拟发货
export const deliveryOrderApi = (id: string) => {
  const index = mockOrdersStore.findIndex(item => item.id === id)
  if (index !== -1) {
    mockOrdersStore[index].status = 2
    mockOrdersStore[index].statusName = '已发货'
    mockOrdersStore[index].deliveryTime = new Date().toLocaleString()
  }
  return Promise.resolve({
    code: 200,
    message: '发货成功',
    data: null
  })
}

// 模拟确认收货
export const confirmOrderApi = (id: string) => {
  const index = mockOrdersStore.findIndex(item => item.id === id)
  if (index !== -1) {
    mockOrdersStore[index].status = 3
    mockOrdersStore[index].statusName = '已完成'
    mockOrdersStore[index].completeTime = new Date().toLocaleString()
  }
  return Promise.resolve({
    code: 200,
    message: '订单完成',
    data: null
  })
}
