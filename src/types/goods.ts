export interface Goods {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  cover: string;
  category: string;
  sales: number;
  rating: string;
  status: number;
  createTime: string;
}

export interface GoodsParams {
  page: number;
  pageSize: number;
  keyword?: string;
  category?: string;
}