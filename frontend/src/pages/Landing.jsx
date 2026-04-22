import React from "react";
import { Scale, FileText, Landmark, Map, ShieldCheck, Bot, ArrowRight, Gavel } from "lucide-react";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function Landing() {
  const login = () => {
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-white text-[#020617]">
      {/* Header */}
      <header className="backdrop-blur-xl bg-white/80 border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-[#002FA7] flex items-center justify-center">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-heading font-extrabold text-lg leading-none">Case Pilot</div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-slate-500 mt-1">For Noida Authority Officers</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="#features" className="hidden md:inline text-sm text-slate-600 hover:text-slate-900" data-testid="link-features">Features</a>
            <a href="#pricing" className="hidden md:inline text-sm text-slate-600 hover:text-slate-900" data-testid="link-pricing">Pricing</a>
            <button
              onClick={login}
              className="bg-[#002FA7] hover:bg-[#00227A] text-white text-sm font-semibold px-5 py-2.5 transition-colors"
              data-testid="login-google-btn-header"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </header>

      {/* Hero - Tetris grid */}
      <section className="max-w-7xl mx-auto px-8 pt-16 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8">
            <div className="cp-kbd-label">केस पायलट · Legal Intelligence</div>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] tracking-tighter mt-6">
              High Court का <span className="text-[#002FA7]">बिंदुवार</span><br/>
              आख्या तैयार करें<br/>
              <span className="text-slate-400">in minutes, not days.</span>
            </h1>
            <p className="mt-8 text-lg text-slate-600 max-w-2xl leading-relaxed">
              Case Pilot नोएडा अथॉरिटी के पटवारी, लेखपाल और विधि अधिकारियों के लिए बना पहला AI सहायक है — writ petitions का पैरा-वार जवाब, counter-affidavit draft, नोएडा गाँव रिकॉर्ड और बोर्ड बैठक निर्णय, सब एक ही जगह।
            </p>
            <div className="mt-10 flex flex-wrap gap-4 items-center">
              <button
                onClick={login}
                className="bg-[#002FA7] hover:bg-[#00227A] text-white text-base font-semibold px-7 py-3.5 flex items-center gap-2 transition-colors"
                data-testid="login-google-btn-hero"
              >
                Sign in with Google <ArrowRight className="h-4 w-4" />
              </button>
              <a href="#features" className="text-sm underline underline-offset-4 text-slate-700 hover:text-[#002FA7]" data-testid="link-see-features">
                देखें यह क्या कर सकता है
              </a>
            </div>
          </div>

          <div className="md:col-span-4 bg-[#0F172A] text-white p-8 flex flex-col justify-between">
            <div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-slate-400">Trusted framework</div>
              <div className="mt-6 font-heading text-3xl font-extrabold leading-tight">
                UP Industrial Area Development Act, 1976
              </div>
              <p className="mt-4 text-slate-300 text-sm leading-relaxed">
                सभी प्रारूप इसी अधिनियम, Land Acquisition Act, Noida Act एवं अद्यतन Noida नीतियों के आधार पर तैयार होते हैं।
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-700 flex items-center gap-2 text-slate-300 text-sm">
              <ShieldCheck className="h-4 w-4" />
              Confidential · Officer-grade drafts
            </div>
          </div>

          {/* Stat Row */}
          <div className="md:col-span-4 border border-slate-200 p-8">
            <div className="text-[11px] tracking-[0.22em] uppercase text-slate-500">01</div>
            <div className="font-heading text-5xl font-extrabold mt-4">72+</div>
            <div className="text-slate-600 mt-2">Noida acquired villages covered</div>
          </div>
          <div className="md:col-span-4 border border-slate-200 p-8">
            <div className="text-[11px] tracking-[0.22em] uppercase text-slate-500">02</div>
            <div className="font-heading text-5xl font-extrabold mt-4">10x</div>
            <div className="text-slate-600 mt-2">faster than manual drafting</div>
          </div>
          <div className="md:col-span-4 bg-[#F8FAFC] border border-slate-200 p-8">
            <div className="text-[11px] tracking-[0.22em] uppercase text-slate-500">03</div>
            <div className="font-heading text-5xl font-extrabold mt-4 text-[#002FA7]">Hindi</div>
            <div className="text-slate-600 mt-2">+ English drafts, toggle ready</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-[#F8FAFC] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-8 py-20">
          <div className="max-w-2xl">
            <div className="cp-kbd-label">Features · विशेषताएँ</div>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight mt-4">
              एक सरकारी अधिकारी को जो चाहिए, सब यहाँ।
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-6">
            <Feature colSpan="md:col-span-7" icon={Bot} title="AI बिंदुवार आख्या" hi="AI Point-wise Reply" desc="Claude Sonnet 4.5 से चलित – writ petition के पैरा-वार जवाब, counter-affidavit, preliminary objections — सब कुछ औपचारिक विधिक हिंदी/English में।" />
            <Feature colSpan="md:col-span-5" icon={Scale} title="Case Management" hi="केस प्रबंधन" desc="High Court, Supreme Court, Civil — सभी cases एक dashboard पर। Next hearing, status, khasra, villages, सब trackable।" />
            <Feature colSpan="md:col-span-4" icon={Map} title="Noida Villages" hi="गाँव रिकॉर्ड" desc="72+ acquired villages, notification year, खसरा संख्या, क्षेत्रफल — एक क्लिक में।" />
            <Feature colSpan="md:col-span-4" icon={Landmark} title="Policies & Board" hi="नीति व बोर्ड बैठक" desc="Noida Authority की सभी सार्वजनिक नीतियाँ, सर्कुलर, बोर्ड बैठक निर्णय एक repository में।" />
            <Feature colSpan="md:col-span-4" icon={FileText} title="Court Search (CNR)" hi="न्यायालय खोज" desc="CNR या case number डालें, eCourts से डेटा लाकर अपने cases में save करें।" />
          </div>
        </div>
      </section>

      {/* Pricing placeholder */}
      <section id="pricing" className="max-w-7xl mx-auto px-8 py-24">
        <div className="cp-kbd-label">Roadmap · आने वाला</div>
        <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight mt-4">शुरुआत में पूरी तरह निःशुल्क।</h2>
        <p className="mt-4 text-slate-600 max-w-2xl">बाद में teams और legal cell के लिए paid plans आएंगे। अभी आप early adopter हैं।</p>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <PriceCard active name="Officer" hi="अधिकारी" price="₹0" period="free forever" features={["Unlimited AI drafts","Case tracking","Villages & Policies"]} />
          <PriceCard name="Legal Cell" hi="लीगल सेल" price="Coming soon" period="team plan" features={["Multi-user workspace","Role-based access","Bulk export to PDF"]} />
          <PriceCard name="Authority" hi="प्राधिकरण" price="Enterprise" period="custom" features={["On-premise deployment","Audit logs","Integration with internal systems"]} />
        </div>
      </section>

      <footer className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-8 py-8 flex items-center justify-between text-sm text-slate-500">
          <div>© {new Date().getFullYear()} Case Pilot — Built for Noida Authority officers.</div>
          <div className="flex items-center gap-2"><Gavel className="h-4 w-4" /> Confidential & Officer-grade</div>
        </div>
      </footer>
    </div>
  );
}

const Feature = ({ icon: Icon, title, hi, desc, colSpan }) => (
  <div className={`${colSpan} bg-white border border-slate-200 p-8 hover:border-slate-400 transition-colors`}>
    <Icon className="h-6 w-6 text-[#002FA7]" />
    <div className="mt-6 font-heading text-2xl font-bold tracking-tight">{title}</div>
    <div className="text-[11px] tracking-[0.22em] uppercase text-slate-500 mt-1">{hi}</div>
    <p className="mt-4 text-slate-600 text-sm leading-relaxed">{desc}</p>
  </div>
);

const PriceCard = ({ name, hi, price, period, features, active }) => (
  <div className={`p-8 border ${active ? "border-[#020617] border-2" : "border-slate-200"} bg-white`} data-testid={`pricing-${name.toLowerCase()}`}>
    <div className="flex items-baseline justify-between">
      <div>
        <div className="font-heading text-2xl font-bold">{name}</div>
        <div className="text-xs tracking-[0.2em] uppercase text-slate-500 mt-1">{hi}</div>
      </div>
      {active && <span className="text-[10px] tracking-[0.2em] uppercase bg-[#020617] text-white px-2 py-1">Current</span>}
    </div>
    <div className="mt-8 font-heading text-4xl font-extrabold">{price}</div>
    <div className="text-sm text-slate-500">{period}</div>
    <ul className="mt-6 space-y-3">
      {features.map((f) => <li key={f} className="text-sm text-slate-700 flex gap-2"><span className="text-[#002FA7]">■</span> {f}</li>)}
    </ul>
  </div>
);
