const config = {
  poweredByHeader: false,
  async headers() {
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(self), microphone=(), geolocation=()"},
      {key:"X-Frame-Options",value:"DENY"}
    ]},{source:"/gravar/:id",headers:[{key:"Permissions-Policy",value:"camera=(self), microphone=(self), geolocation=()"}]},{source:"/demo",headers:[{key:"Permissions-Policy",value:process.env.NODE_ENV==="development"&&process.env.VOICE_DEMO_LOCAL_ENABLED==="true"?"camera=(), microphone=(self), geolocation=()":"camera=(), microphone=(), geolocation=()"}]}];
  }
};
export default config;
