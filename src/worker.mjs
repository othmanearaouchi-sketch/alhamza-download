const json = (body, init = {}) => Response.json(body, {
  headers: {
    "Cache-Control": "no-store"
  },
  ...init
});

export class DownloadCounter {
  constructor(ctx) {
    this.ctx = ctx;
    this.count = 0;
    this.ready = this.ctx.blockConcurrencyWhile(async () => {
      this.count = (await this.ctx.storage.get("download_count")) ?? 0;
    });
  }

  async fetch(request) {
    await this.ready;

    if (request.method === "GET") {
      return json({ success: true, total_downloads: this.count });
    }

    if (request.method !== "POST") {
      return json({ success: false, error: "Method not allowed" }, {
        status: 405,
        headers: { Allow: "GET, POST" }
      });
    }

    this.count += 1;
    await this.ctx.storage.put("download_count", this.count);
    console.log(JSON.stringify({
      event: "mediafire_download_click",
      total_downloads: this.count
    }));

    return json({ success: true, total_downloads: this.count });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/.well-known/assetlinks.json") {
      return new Response(JSON.stringify([{
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "com.digitaljoutia.digital_joutia",
          sha256_cert_fingerprints: [
            "4A:00:41:95:72:D7:2E:C1:82:E5:C1:3D:25:97:75:C4:DE:95:D9:66:74:93:B6:6F:82:9C:18:05:71:9B:18:12"
          ]
        }
      }]), {
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" }
      });
    }

    const productMatch = url.pathname.match(/^\/product\/([0-9a-f-]{36})$/i);
    if (productMatch && request.method === "GET") {
      const productId = productMatch[1];
      const apkUrl = "https://wyxhfsqzqvnzrwyvshqd.supabase.co/storage/v1/object/public/app-releases/11/1797135830594_alhamza-user-1.0.6-build11.apk";
      return new Response(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f6f2">
  <title>إعلان على الهمزة</title>
  <style>
    :root{color-scheme:light;--teal:#14776f;--gold:#e7b33e;--ink:#25211d;--paper:#f8f6f2}
    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--paper);font-family:system-ui,"Noto Sans Arabic",sans-serif;color:var(--ink)}
    main{width:min(100%,480px);padding:36px 24px;background:#fff;border:1px solid #e8e3d8;border-radius:24px;text-align:center;box-shadow:0 16px 48px #25211d12}
    .mark{width:68px;height:68px;margin:0 auto 18px;display:grid;place-items:center;border-radius:18px;background:#211e1a;color:var(--gold);font-size:40px;font-weight:800}
    h1{margin:0 0 10px;font-size:25px}p{margin:0 auto 24px;line-height:1.8;color:#686158}
    a{display:block;padding:15px 18px;border-radius:14px;background:var(--teal);color:#fff;text-decoration:none;font-weight:800}
    small{display:block;margin-top:18px;color:#827b72;direction:ltr;overflow-wrap:anywhere}
  </style>
</head>
<body><main>
  <div class="mark" aria-hidden="true">ه</div>
  <h1>هذا الإعلان على تطبيق الهمزة</h1>
  <p>افتح هذا الرابط من هاتفك لعرض الإعلان. إذا لم يكن التطبيق مثبتاً، حمّله أولاً ثم افتح الرابط مجدداً.</p>
  <a href="${apkUrl}">تحميل تطبيق الهمزة للأندرويد</a>
  <small>رقم الإعلان: ${productId}</small>
</main></body></html>`, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    if (url.pathname === "/api/track-download") {
      const id = env.DOWNLOAD_COUNTER.idFromName("global-download-counter");
      return env.DOWNLOAD_COUNTER.get(id).fetch(request);
    }

    return env.ASSETS.fetch(request);
  }
};
