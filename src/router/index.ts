import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'

const routes: Array<RouteRecordRaw> = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/login/index.vue')
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/register/index.vue')
    },
    {
        path: '/help',
        name: 'Help',
        component: () => import('../views/help/index.vue'),
        meta: { title: '帮助中心' }
    },
    {
        path: '/privacy',
        name: 'Privacy',
        component: () => import('../views/privacy/index.vue'),
        meta: { title: '隐私声明' }
    },
    {
        path: '/terms',
        name: 'Terms',
        component: () => import('../views/terms/index.vue'),
        meta: { title: '使用条款' }
    },
    {
        path: '/conditions',
        name: 'Conditions',
        component: () => import('../views/conditions/index.vue'),
        meta: { title: '使用条件' }
    },
    {
        path: '/',
        component: () => import('../layout/index.vue'),
        redirect: '/home',
        children: [
            { path: 'home', name: 'Home', component: () => import('../views/home/index.vue'), meta: { title: '首页' } },
            { path: 'mall', name: 'Mall', component: () => import('../views/mall/index.vue'), meta: { title: '商城列表' } },
            { path: 'goods/:id', name: 'GoodsDetail', component: () => import('../views/goods-detail/index.vue'), meta: { title: '商品详情' } },
            { path: 'goods-category/:category', name: 'GoodsCategory', component: () => import('../views/goods-category/index.vue'), meta: { title: '商品分类' } },
            { path: 'cart', name: 'Cart', component: () => import('../views/cart/index.vue'), meta: { title: '购物车' } },
            { path: 'checkout', name: 'Checkout', component: () => import('../views/checkout/index.vue'), meta: { title: '订单确认' } },
            { path: 'my-orders', name: 'MyOrders', component: () => import('../views/my-orders/index.vue'), meta: { title: '我的订单', roles: ['user'] } },
            { path: 'profile', name: 'Profile', component: () => import('../views/profile/index.vue'), meta: { title: '个人中心' } },
            { path: 'messages', name: 'Messages', component: () => import('../views/messages/index.vue'), meta: { title: '消息中心' } },
            { path: 'dashboard', name: 'Dashboard', component: () => import('../views/dashboard/index.vue'), meta: { title: '数据看板', roles: ['admin'] } },
            { path: 'goods-manage', name: 'AdminGoods', component: () => import('../views/admin/goods/index.vue'), meta: { title: '商品管理', roles: ['admin'] } },
            { path: 'goods-add', name: 'AdminGoodsAdd', component: () => import('../views/admin/goods/add.vue'), meta: { title: '新增商品', roles: ['admin'] } },
            { path: 'goods-edit/:id', name: 'AdminGoodsEdit', component: () => import('../views/admin/goods/add.vue'), meta: { title: '编辑商品', roles: ['admin'] } },
            { path: 'order-manage', name: 'AdminOrders', component: () => import('../views/admin/order/index.vue'), meta: { title: '订单管理', roles: ['admin'] } },
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
    const store = useUserStore()
    const token = localStorage.getItem('token')
    
    // 无需登录的页面
    if (to.path === '/login') {
        if (token) {
            // 已登录则跳转到首页
            next('/')
        } else {
            next()
        }
        return
    }
    
    // 无需登录的页面 - 添加注册页面
    if (to.path === '/register') {
        next() // 直接允许访问注册页面，不需要检查登录状态
        return
    }
    
    // 无需登录的页面 - 添加条款和帮助页面
    if (to.path === '/help' || to.path === '/privacy' || to.path === '/terms' || to.path === '/conditions') {
        next() // 直接允许访问这些页面，不需要检查登录状态
        return
    }
    
    // 检查是否需要登录
    if (!token) {
        ElMessage.error('请先登录' as any)
        next('/login')
        return
    }
    
    // 检查权限
    if (to.meta?.roles && Array.isArray(to.meta.roles)) {
        const userRole = store.userInfo.role
        if (!to.meta.roles.includes(userRole)) {
            ElMessage.error('权限不足' as any)
            next(from.path || '/')
            return
        }
    }
    
    next()
})

export default router