import { Chat } from "@/components/Chat";
import { SanadMark } from "@/components/SanadMark";

/**
 * Sanad web version: the same conversation as on WhatsApp, for people who prefer not to keep a
 * chat on their phone. Prototype under review with partner organizations.
 */
export default function Home() {
  return (
    <main className="mx-auto grid min-h-svh max-w-[74rem] items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16 lg:py-12">
      <section aria-labelledby="sanad-title" className="flex flex-col gap-5 max-lg:order-2">
        <div className="flex items-center gap-3">
          <SanadMark size={52} hand="#d4f2e3" person="#ffffff" />
          <div className="flex flex-col">
            <span className="text-3xl leading-none font-bold">سند</span>
            <span lang="en" dir="ltr" className="text-xs font-semibold tracking-[0.3em] text-on-field-muted">
              SANAD
            </span>
          </div>
        </div>
        <p className="w-fit rounded-full border border-white/25 px-3 py-1 text-xs text-on-field-muted">
          نسخة تجريبية · قيد المراجعة مع جهات مختصة
        </p>
        <h1 id="sanad-title" className="text-4xl leading-tight font-bold text-balance sm:text-5xl">
          سند: مساعد آمن ضد الابتزاز والعنف الرقمي
        </h1>
        <p className="max-w-[34rem] text-lg leading-relaxed text-on-field-muted">
          سند مساعد رقمي يقدّم الإرشاد الأولي لمن تتعرّض للابتزاز أو العنف الرقمي، ويتحدّث باللهجة الفلسطينية ليكون قريبًا
          ومفهومًا. يحلّل الرسائل المشبوهة، ويضع خطة عملية للساعات الأربع والعشرين الأولى، ويرشد إلى توثيق الأدلة وتأمين
          الحسابات، ويدلّ على الجهات المختصة التي يمكن التوجّه إليها.
        </p>
        <ul className="flex flex-col gap-2 text-sm text-on-field-muted">
          <li>• بدون تسجيل، وبدون ما يطلب اسمك.</li>
          <li>• ما بيحفظ المحادثة، وبتقدري تمسحيها بأي وقت.</li>
          <li>• ما بيطلب صور أبداً، النص بيكفي.</li>
        </ul>
        <p className="rounded-2xl bg-field-deep p-4 text-sm leading-relaxed">
          <strong>إذا إنتِ بخطر هلأ:</strong> اتصلي بالشرطة 100 أو الإسعاف 101. وخط سوا 121 مجاني لدعم النساء والأطفال.
        </p>
        <p className="text-xs text-on-field-muted">
          سند أداة إرشاد أولي، وما بتغني عن الاستشارة القانونية أو النفسية المتخصصة. مشروع مجتمعي من Orryvia Systems.
        </p>
      </section>

      <div className="h-[min(46rem,calc(100svh-3rem))] min-h-[32rem] overflow-hidden rounded-[2rem] border-[10px] border-[#0e1d31] shadow-2xl max-lg:order-1 max-sm:h-[calc(100svh-3rem)] max-sm:rounded-3xl max-sm:border-4">
        <Chat />
      </div>
    </main>
  );
}
