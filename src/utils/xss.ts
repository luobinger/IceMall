// src/utils/xss.ts
import DOMPurify from 'dompurify'
export const sanitize = (html: string) => DOMPurify.sanitize(html)
// 使用: <div v-html="sanitize(goods.detail)"></div>