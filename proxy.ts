import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// this creates a route matcher that will match all routes except for Next.js internals and static files, while always allowing access to API routes. The matcher uses a regular expression to exclude certain paths and file types from being protected by the middleware.

const isPublicRoute = createRouteMatcher([
    "/sign-in",
    "/sign-up",
    "/",
    "/home"
])

const isPublicApiRoute = createRouteMatcher([
    "/api/video",
])

export default clerkMiddleware(async (auth, req) => {
    const {userId} = await auth();
    const currentUrl = new URL(req.url);
    const isAccessingDashboard = currentUrl.pathname === "/home"
    const isApiRequest = currentUrl.pathname.startsWith("/api")


    if(userId && isPublicRoute(req) && (!isAccessingDashboard)){
        return NextResponse.redirect(new URL("/home", req.url))
    }
    // not logged in and trying to access a protected route
    if(!userId){ 
        // ifthe user is not looged in and trying to access a protected route, then redirect to signin page
        if(!isPublicApiRoute(req) && !isPublicRoute(req)){
            return NextResponse.redirect(new URL("/sign-in", req.url))
        }

        // if the req for thr protected api route  and the user is not authenticated, qthen also redirect to signin page

        if(isApiRequest && !isPublicApiRoute(req)){
            return NextResponse.redirect(new URL("/sign-in", req.url))
        }
    }

    return NextResponse.next();

});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};

// waht this middleware does is it checks if the user is authenticated before allowing access to certain routes. If the user is not authenticated, they will be redirected to the sign-in page. The matcher configuration specifies which routes should be protected by this middleware. In this case, it protects all routes except for Next.js internals and static files, while always allowing access to API routes.    
// it is important to note that this middleware should be placed in the `app` directory of a Next.js project, and it will automatically apply to all routes defined within that directory.
