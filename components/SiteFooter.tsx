import type { Locale } from "@/lib/content";

export function SiteFooter({ locale, email, title }: { locale: Locale; email?: string; title?: string }) {
  const isChinese = locale === "zh";
  return <footer className="site-footer" id="contact">
    <div className="contact-footer-main">
      <div className="shell contact-footer-layout">
        <div><span className="contact-footer-kicker">{isChinese ? "保持联系" : "LET'S CONNECT"}</span>{title && <h2>{title}</h2>}</div>
        <div className="contact-footer-links">
          {email && <a href={`mailto:${email}`}>
              <span className="contact-footer-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6" /></svg></span>
              <span><strong>Email</strong><small>{email}</small></span>
            </a>}
          <a href="https://xhslink.cn/o/9kixndDbpMm" target="_blank" rel="noreferrer">
            <span className="contact-footer-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13.5 4H20v6.5M19.5 4.5 11 13M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></svg></span>
            <span><strong>{isChinese ? "小红书" : "Xiaohongshu"}</strong><small>{isChinese ? "访问我的主页" : "Visit my profile"}</small></span>
          </a>
        </div>
      </div>
    </div>
    <div className="shell footer-row">
      <span className="wordmark">Chelsea<span>.</span></span>
      <span>© 2026 Chelsea Zhao</span>
      <span>{locale === "zh" ? "保持好奇，继续动手。" : "Stay curious. Keep building."}</span>
      <a className="back-to-top" href="#top" aria-label={locale === "zh" ? "返回顶部" : "Back to top"}><span aria-hidden="true" /></a>
    </div>
  </footer>;
}
