import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/recipes/:path*",
    "/log/:path*",
    "/favorites/:path*",
    "/profile/:path*",
    "/analytics/:path*",
  ],
};
