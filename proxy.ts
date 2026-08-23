import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  const hasSession = Boolean(request.cookies.get("admin_session")?.value)

  if (pathname === "/admin" && hasSession) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin/home"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith("/admin/") && !hasSession) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith("/cn/") || pathname === "/cn") {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace("/cn", "")
    const rewriteResponse = NextResponse.rewrite(url)
    rewriteResponse.headers.set("x-locale", "zh")
    rewriteResponse.headers.set("x-search-params", search)
    return rewriteResponse
  }

  const response = NextResponse.next()
  response.headers.set("x-locale", "en")
  response.headers.set("x-search-params", search)
  return response
}

export const config = {
  matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
}
