import { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'
const { Random } = Mock

// 为 orderList 提供明确的类型注解
const orderList: {
  orderNo: string;
  amount: number;
  status: string;
  createTime: string;
  buyer: string;
}[] = []

for (let i = 0; i < 30; i++) {
  orderList.push({
    orderNo: 'ORD' + Random.id(),
    amount: Random.integer(100, 10000),
    status: Random.pick(['待支付', '已发货', '已完成', '已取消']),
    createTime: Random.datetime(),
    buyer: Random.pick(['admin', 'user', 'guest'])
  })
}

export default [
  {
    url: '/api/order/list',
    method: 'get',
    response: () => {
      return { code: 200, data: orderList }
    }
  }
] as MockMethod[]