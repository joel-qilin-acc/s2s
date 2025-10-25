import { convexAuthNextjsMiddleware, createRouteMatcher, nextjsMiddlewareRedirect } from "@convex-dev/auth/nextjs/server";
import { isBypassRoutes, isProtectedRoutes, isPublicRoutes } from "./lib/permissions";

const BypassMatcher = createRouteMatcher(isBypassRoutes);
const PublicRoutesMatcher = createRouteMatcher(isPublicRoutes);
const ProtectedRoutesMatcher = createRouteMatcher(isProtectedRoutes);
 
export default convexAuthNextjsMiddleware(async(request , {convexAuth})=>{
    if(BypassMatcher(request)) return
    const authed = await convexAuth.isAuthenticated();
    if (PublicRoutesMatcher(request) && authed) {
        return nextjsMiddlewareRedirect(request, '/dashboard')
    }
    if (ProtectedRoutesMatcher(request) && !authed) {
        return nextjsMiddlewareRedirect(request, '/auth/sign-in')
    }

    return 
},
{
    cookieConfig: {
       maxAge: 60 * 60 * 24 * 30, // 30 days
    }
});
 
export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};