import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题，同时用于 document.title 与侧边栏菜单 */
    title?: string
    /** 访问该路由所需的权限码，缺省表示登录即可访问 */
    permission?: string
    /** 无需登录即可访问 */
    public?: boolean
  }
}
