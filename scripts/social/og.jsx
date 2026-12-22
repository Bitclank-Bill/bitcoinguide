// The picture shown when bitcoinguide.app is shared: 1200 x 630, drawn from the site's own icons, logo and font.
// Remake it with: node scripts/social/make.mjs (needs Chrome)
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SECTION_ICONS } from "@/components/icons/sections";
import OogaCavemanIcon from "@/components/OogaCavemanIcon";

const ORDER = ["literature", "resources", "labs", "dice", "video", "quantum"];

export const html = ({ font, logo }) => "<!doctype html>" + renderToStaticMarkup(
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <style dangerouslySetInnerHTML={{ __html: `
@font-face{font-family:JB;src:url(${font}) format("woff2");font-weight:100 800}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:JB,monospace;color:#dbe5d8;padding:34px 40px;
 background:linear-gradient(#1f4a2c40 1px,transparent 1px) 0 0/44px 44px,linear-gradient(90deg,#1f4a2c40 1px,transparent 1px) 0 0/44px 44px,radial-gradient(ellipse at center,#12351d,#050807 78%)}
.w{height:100%;border:2px solid #2b4a35;background:#070a09;display:flex;flex-direction:column;box-shadow:0 0 70px #22c55e40}
.bar{height:40px;border-bottom:2px solid #1e2b24;background:#0d1211;display:flex;align-items:center;gap:11px;padding:0 22px;color:#7d9584;font-size:20px}
.bar i{width:11px;height:11px;border-radius:50%;background:#53665a}.bar b{margin-left:auto;font-weight:500;color:#34e06a}
.h{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 42px}
.t{display:flex;align-items:center;gap:26px;font-size:92px;font-weight:500;letter-spacing:-2px;white-space:nowrap}
.t img{width:108px;height:108px;border-radius:50%;background:#fff;padding:2px}.ooga{height:104px;width:104px}
.s{font-size:34px;color:#a3b8a6;margin-top:20px}.s em{font-style:normal;color:#34e06a}
.s u{display:inline-block;width:17px;height:33px;background:#34e06a;vertical-align:-6px;margin-left:8px}
.g{display:grid;grid-template-columns:386px 344px 1fr;border-top:2px solid #1e2b24}
.c{height:112px;display:flex;align-items:center;gap:16px;padding-left:22px;border-left:5px solid;font-size:26px;font-weight:600;white-space:nowrap}
.c:nth-child(-n+3){border-bottom:2px solid #1e2b24}.c span{color:#dbe5d8}.si-soft{opacity:.45}` }} />
    </head>
    <body>
      <div className="w">
        <div className="bar"><i /><i /><i /><b>bitcoinguide.app</b></div>
        <div className="h">
          <div className="t"><img src={logo} alt="" />Bitcoin Guide<OogaCavemanIcon className="ooga" /></div>
          <p className="s"><em>$</em> Learn Bitcoin. Hold your own keys.<u /></p>
        </div>
        <div className="g">
          {ORDER.map((k) => { const { Icon, label } = SECTION_ICONS[k], color = k === "labs" ? "#F59E0B" : SECTION_ICONS[k].color; // Labs is lighter on dark, as on the landing page
             return <div key={k} className="c" style={{ borderLeftColor: color, color }}><Icon size={58} /><span>{label}</span></div>; })}
        </div>
      </div>
    </body>
  </html>
);
