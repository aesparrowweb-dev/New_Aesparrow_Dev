import Script from 'next/script';
import { getSiteSettings } from '@/lib/cms';

/**
 * Injects the marketing/analytics tags configured from the admin (Marketing
 * screen → `tracking` setting), with Google Consent Mode v2 defaulting to
 * DENIED until the visitor consents. Supported tags:
 *   • Google Tag Manager (gtmId)
 *   • GA4 (ga4Id) via gtag.js
 *   • Google Ads (googleAdsId) via gtag.js
 *   • Meta Pixel (metaPixelId)
 *
 * Everything is optional — with nothing configured this renders nothing.
 */

interface Tracking {
  gtmId?: string;
  ga4Id?: string;
  googleAdsId?: string;
  googleAdsLeadLabel?: string;
  metaPixelId?: string;
  linkedinPartnerId?: string;
  clarityId?: string;
  consentRequired?: boolean;
}

export async function MarketingScripts() {
  const settings = await getSiteSettings();
  const t = ((settings.tracking as Tracking | undefined) ?? {}) as Tracking;
  const { gtmId, ga4Id, googleAdsId, googleAdsLeadLabel, metaPixelId, linkedinPartnerId, clarityId, consentRequired } = t;

  const hasGoogle = Boolean(ga4Id || googleAdsId);
  if (!gtmId && !hasGoogle && !metaPixelId && !linkedinPartnerId && !clarityId) return null;

  const gtagLoadId = ga4Id || googleAdsId;

  return (
    <>
      {/* Expose non-secret IDs to the client tracking helpers. */}
      <Script id="aes-mkt-config" strategy="beforeInteractive">
        {`window.__AES_MKT=${JSON.stringify({
          googleAdsId: googleAdsId ?? '',
          googleAdsLeadLabel: googleAdsLeadLabel ?? '',
          metaPixelId: metaPixelId ?? '',
          consentRequired: Boolean(consentRequired),
        })};`}
      </Script>

      {/* Consent Mode v2 default — denied until the banner grants it. */}
      <Script id="aes-consent-default" strategy="beforeInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
        gtag('consent','default',{ad_storage:'${consentRequired ? 'denied' : 'granted'}',analytics_storage:'${consentRequired ? 'denied' : 'granted'}',ad_user_data:'${consentRequired ? 'denied' : 'granted'}',ad_personalization:'${consentRequired ? 'denied' : 'granted'}',wait_for_update:500});`}
      </Script>

      {gtmId && (
        <Script id="aes-gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}

      {hasGoogle && gtagLoadId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagLoadId}`} strategy="afterInteractive" />
          <Script id="aes-gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${
              ga4Id ? `gtag('config','${ga4Id}');` : ''
            }${googleAdsId ? `gtag('config','${googleAdsId}');` : ''}`}
          </Script>
        </>
      )}

      {metaPixelId && (
        <Script id="aes-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');${
            consentRequired ? "fbq('consent','revoke');" : ''
          }fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}

      {/* LinkedIn Insight Tag (LinkedIn Ads conversion + retargeting). */}
      {linkedinPartnerId && (
        <>
          <Script id="aes-linkedin" strategy="afterInteractive">
            {`_linkedin_partner_id="${linkedinPartnerId}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(_linkedin_partner_id);(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})(window.lintrk);`}
          </Script>
          <noscript
            dangerouslySetInnerHTML={{
              __html: `<img height="1" width="1" style="display:none" alt="" src="https://px.ads.linkedin.com/collect/?pid=${linkedinPartnerId}&fmt=gif" />`,
            }}
          />
        </>
      )}

      {/* Microsoft Clarity (heatmaps + session insights). */}
      {clarityId && (
        <Script id="aes-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}

      {gtmId && (
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          }}
        />
      )}
    </>
  );
}
