import type { FlowNode, MessageKind, NodeId } from "./types.ts";

/*
 * Sanad's words. Every reply the person sees is written here, in Palestinian Arabic, and must be
 * reviewed by the partner organization (legal and psychosocial) before public launch.
 * The AI never writes advice: it only picks which of these nodes to show (see analysis.ts).
 *
 * Verified facts used below (December 2026):
 * - Emergency numbers: police 100, ambulance 101, civil defence 102.
 * - Sawa helpline 121: free, for women and children, West Bank and Gaza; 1-800-500-121 from
 *   East Jerusalem.
 * - StopNCII.org: for intimate images of people 18 and over. Take It Down (NCMEC): for images
 *   taken before 18. Both create a digital fingerprint on the person's own device; the image
 *   is not uploaded.
 *
 * PLACEHOLDER: partner organizations (legal and psychosocial) are not agreed yet; see
 * `support_legal`.
 */

const PARTNER_PENDING = "(بالنسخة الرسمية: هون بتظهر طريقة التواصل مع الجهة الشريكة، بعد الاتفاق معها.)";

const nodes: FlowNode[] = [
  // ----- Start -----
  {
    id: "start",
    bubbles: [
      { text: "أهلاً فيكِ، أنا سند 🤍 بساعدك إذا حدا بيضايقك أو بيهددك أو بيبتزك على الإنترنت." },
      { text: "ما بطلب اسمك ولا أي معلومة عنك، وما بحفظ المحادثة." },
      { text: "شو بتحبي نعمل؟" },
    ],
    options: [
      { label: "وصلتني رسالة مشبوهة", to: "analyze" },
      { label: "حدا بيهددني أو بيبتزني", to: "blackmail" },
      { label: "حدا عامل حساب باسمي", to: "impersonation" },
      { label: "صور مزيفة أو خاصة إلي", to: "images" },
      { label: "حدا بيضايقني", to: "harassment" },
      { label: "بدي أأمّن حساباتي", to: "secure" },
      { label: "بدي أحكي مع جهة دعم", to: "support" },
    ],
  },

  // ----- Analyze a message -----
  {
    id: "analyze",
    bubbles: [
      { text: "انسخي نص الرسالة وابعتيه هون. إذا بدك، شيلي الأسماء منه." },
      { text: "ما تبعتي صور أبداً، النص بيكفي. وأنا ما بحفظ الرسالة بعد ما أحللها.", tone: "ok" },
    ],
    awaitsMessage: true,
    options: [{ label: "رجوع", to: "start" }],
  },
  {
    id: "result_danger",
    bubbles: [{ text: "⚠️ هاي الرسالة فيها تهديد بإيذاء جسدي. سلامتك أهم إشي.", tone: "warn" }],
    next: "emergency",
  },
  {
    id: "result_blackmail",
    bubbles: [
      {
        text: "⚠️ هاي الرسالة فيها مؤشرات ابتزاز: تهديد بنشر صور أو معلومات، أو طلب مصاري أو إشي مقابل السكوت.",
        tone: "warn",
      },
      { text: "إنتِ مش غلطانة، ومش لحالك. أول إشي: لا تردي عليه ولا تدفعي." },
    ],
    options: [
      { label: "شو أعمل هلأ؟", to: "blackmail" },
      { label: "كيف أوثّق الأدلة؟", to: "evidence" },
    ],
  },
  {
    id: "result_scam",
    bubbles: [
      { text: "⚠️ هاي الرسالة شكلها محاولة احتيال أو سرقة حساب.", tone: "warn" },
      { text: "لا تضغطي على أي رابط فيها، ولا تعطي أي رمز تحقق أو كلمة سر لحدا، حتى لو حكالك إنه من الشركة." },
    ],
    options: [
      { label: "أمّني حساباتي", to: "secure" },
      { label: "حلّلي رسالة ثانية", to: "analyze" },
      { label: "القائمة الرئيسية", to: "start" },
    ],
  },
  {
    id: "result_harassment",
    bubbles: [
      { text: "هاي الرسالة فيها مضايقة أو كلام مش مقبول، حتى لو ما فيها تهديد مباشر.", tone: "warn" },
      { text: "من حقك توقفيه. في خطوات بسيطة بتحميكِ." },
    ],
    options: [
      { label: "شو أعمل؟", to: "harassment" },
      { label: "حلّلي رسالة ثانية", to: "analyze" },
    ],
  },
  {
    id: "result_unclear",
    bubbles: [
      { text: "في كلمات بالرسالة ممكن تكون مقلقة، بس مش واضح إذا هي تهديد." },
      { text: "إذا حاسة إنك مش مرتاحة، ثقي بإحساسك. حابة نشوف الخطوات اللي بتحميكِ؟" },
    ],
    options: [
      { label: "آه، شو أعمل؟", to: "blackmail" },
      { label: "حلّلي رسالة ثانية", to: "analyze" },
      { label: "القائمة الرئيسية", to: "start" },
    ],
  },
  {
    id: "result_none",
    bubbles: [
      { text: "ما لقيت مؤشرات تهديد أو احتيال واضحة بهالرسالة." },
      { text: "بس إذا الشخص بيلاحقك أو بيضايقك باستمرار، هاد تحرش حتى لو الكلام مش تهديد مباشر." },
    ],
    options: [
      { label: "حدا بيضايقني", to: "harassment" },
      { label: "حلّلي رسالة ثانية", to: "analyze" },
      { label: "القائمة الرئيسية", to: "start" },
    ],
  },

  // ----- Blackmail and threats -----
  {
    id: "blackmail",
    bubbles: [
      { text: "أنا معكِ، وإنتِ مش غلطانة." },
      { text: "قبل كل إشي: في حدا مهددك إنه يأذيكِ جسدياً، أو إنتِ بخطر هلأ؟" },
    ],
    options: [
      { label: "آه، أنا بخطر", to: "emergency", danger: true },
      { label: "لا", to: "age" },
    ],
  },
  {
    id: "emergency",
    bubbles: [
      {
        text: "سلامتك أهم إشي.\nاتصلي فوراً بالشرطة 100، أو الإسعاف 101.\nوإذا بتقدري، روحي لمكان آمن عند حدا بتثقي فيه.",
        tone: "warn",
      },
      { text: "وبتقدري تحكي مع خط سوا 121، مجاني، لدعم النساء والأطفال." },
      { text: "لما تكوني بأمان، بقدر أساعدك بالخطوات الجاية." },
    ],
    options: [
      { label: "شو أعمل بعدين؟", to: "plan" },
      { label: "جهات الدعم", to: "support" },
    ],
  },
  {
    id: "age",
    bubbles: [{ text: "عمرك أقل من 18 سنة؟ ما بنحفظ الجواب، بس بيفرق بالجهات اللي بتساعدك." }],
    options: [
      { label: "آه", to: "minor" },
      { label: "لا", to: "plan" },
    ],
  },
  {
    id: "minor",
    bubbles: [
      {
        text: "إلك حق بحماية خاصة.\nاحكي لشخص كبير بتثقي فيه: أمك، أختك الكبيرة، أو المرشدة بالمدرسة.",
        tone: "warn",
      },
      { text: "وبتقدري تتصلي بخط سوا 121، مجاني، وبيساعد الأطفال والبنات بسرية." },
      { text: "وهاي الخطوات اللي بتحميكِ هلأ:" },
    ],
    next: "plan",
  },
  {
    id: "plan",
    bubbles: [
      { text: "خطة أول 24 ساعة:" },
      {
        text: "١. لا تدفعي أي مبلغ. الدفع غالباً بيخلي الطلبات تزيد.\n٢. لا تحذفي المحادثة ولا تحظري الحساب قبل ما توثّقي.\n٣. لا تبعتي صور أو معلومات زيادة.\n٤. لا تواجهيه ولا تتفاوضي معه.\n٥. احكي لشخص بتثقي فيه.",
        tone: "ok",
      },
    ],
    options: [
      { label: "كيف أوثّق الأدلة؟", to: "evidence" },
      { label: "أمّني حساباتي", to: "secure" },
      { label: "جهات الدعم", to: "support" },
    ],
  },
  {
    id: "evidence",
    bubbles: [
      { text: "هيك بتوثّقي الأدلة بطريقة بتنفع عند التبليغ:" },
      {
        text: "١. صوّري الشاشة للمحادثة كاملة، بحيث يبين اسم الحساب والتاريخ.\n٢. انسخي رابط حساب الشخص، مش بس اسمه.\n٣. اكتبي التواريخ والأوقات.\n٤. احفظي النسخ بمكان آمن ما حدا بيوصله.\n٥. بعد التوثيق، بلّغي عن الحساب للمنصة.",
        tone: "ok",
      },
    ],
    options: [
      { label: "جهات الدعم", to: "support" },
      { label: "أمّني حساباتي", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },

  // ----- Impersonation -----
  {
    id: "impersonation",
    bubbles: [
      { text: "حساب مزيف باسمك أو بصورك مزعج كثير، بس بينحل." },
      {
        text: "١. انسخي رابط الحساب المزيف وصوّري صفحته.\n٢. بلّغي عنه من داخل التطبيق، واختاري إنه بينتحل شخصيتك (إنتِ).\n٣. اطلبي من صحابك يبلّغوا عنه كمان.\n٤. حذّري أهلك وصحابك إنه مش إنتِ، وما يبعتوله إشي.",
        tone: "ok",
      },
      { text: "وإذا الحساب بيستخدم صورك ليبتزك، هاد ابتزاز." },
    ],
    options: [
      { label: "حدا بيبتزني", to: "blackmail" },
      { label: "أمّني حساباتي", to: "secure" },
      { label: "جهات الدعم", to: "support" },
    ],
  },

  // ----- Fake or intimate images -----
  {
    id: "images",
    bubbles: [
      { text: "اللي صار مش غلطك، حتى لو الصورة مزيفة أو معدلة بالذكاء الاصطناعي." },
      { text: "لا تتواصلي مع الشخص، ووثّقي كل إشي قبل أي خطوة." },
      { text: "في أدوات مجانية بتساعد تمنع نشر الصور الخاصة. عمرك أقل من 18 سنة؟" },
    ],
    options: [
      { label: "آه", to: "images_minor" },
      { label: "لا", to: "images_adult" },
    ],
  },
  {
    id: "images_adult",
    bubbles: [
      {
        text: "موقع StopNCII.org مجاني، بيعمل «بصمة رقمية» للصورة من جهازك، والصورة نفسها ما بتنرفع.\nالمنصات المشاركة، مثل فيسبوك وإنستغرام، بتستخدم البصمة لتمنع نشرها.",
        tone: "ok",
      },
      { text: "وبلّغي عن أي منشور فيه الصورة من داخل التطبيق." },
    ],
    options: [
      { label: "كيف أوثّق الأدلة؟", to: "evidence" },
      { label: "جهات الدعم", to: "support" },
      { label: "حدا بيبتزني", to: "blackmail" },
    ],
  },
  {
    id: "images_minor",
    bubbles: [
      {
        text: "موقع Take It Down مجاني، للصور اللي انعملت قبل عمر 18. بيعمل «بصمة رقمية» للصورة من جهازك، والصورة نفسها ما بتنرفع.",
        tone: "ok",
      },
      { text: "واحكي لشخص كبير بتثقي فيه، أو اتصلي بخط سوا 121 المجاني.", tone: "warn" },
    ],
    options: [
      { label: "كيف أوثّق الأدلة؟", to: "evidence" },
      { label: "جهات الدعم", to: "support" },
    ],
  },

  // ----- Harassment -----
  {
    id: "harassment",
    bubbles: [
      { text: "المضايقة مش إشي لازم تتحمليه." },
      {
        text: "١. وثّقي الرسائل قبل أي إشي.\n٢. احظري الحساب وبلّغي عنه من داخل التطبيق.\n٣. خلّي حساباتك خاصة، وحددي مين بيقدر يبعتلك.\n٤. احكي لشخص بتثقي فيه.",
        tone: "ok",
      },
      { text: "إذا صار في تهديد، أو الشخص بيعرف وين إنتِ، خبريني فوراً." },
    ],
    options: [
      { label: "صار في تهديد", to: "blackmail", danger: true },
      { label: "أمّني حساباتي", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },

  // ----- Account security -----
  {
    id: "secure",
    bubbles: [{ text: "أي حساب بدك نأمّن؟" }],
    options: [
      { label: "واتساب", to: "secure_whatsapp" },
      { label: "إنستغرام", to: "secure_instagram" },
      { label: "فيسبوك", to: "secure_facebook" },
      { label: "نصائح عامة", to: "secure_general" },
    ],
  },
  {
    id: "secure_whatsapp",
    bubbles: [
      {
        text: "واتساب:\n١. الإعدادات ← الحساب ← التحقق بخطوتين ← تفعيل. اختاري رمز ما حدا بيعرفه.\n٢. الإعدادات ← الأجهزة المرتبطة: اطلعي من أي جهاز مش إلك.\n٣. الإعدادات ← الخصوصية: خلّي الصورة والحالة لجهات الاتصال بس.\n٤. رمز الـ 6 أرقام اللي بيوصلك برسالة: لا تعطيه لحدا أبداً.",
        tone: "ok",
      },
    ],
    options: [
      { label: "حساب ثاني", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },
  {
    id: "secure_instagram",
    bubbles: [
      {
        text: "إنستغرام:\n١. الإعدادات ← مركز الحسابات ← كلمة السر والأمان ← المصادقة الثنائية: فعّليها.\n٢. بنفس المكان: «أماكن تسجيل الدخول»، واطلعي من أي جهاز مش إلك.\n٣. الإعدادات ← خصوصية الحساب: خلّيه خاص.\n٤. غيّري كلمة السر إذا حاسة إنها انعرفت.",
        tone: "ok",
      },
    ],
    options: [
      { label: "حساب ثاني", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },
  {
    id: "secure_facebook",
    bubbles: [
      {
        text: "فيسبوك:\n١. الإعدادات ← مركز الحسابات ← كلمة السر والأمان ← المصادقة الثنائية: فعّليها.\n٢. بنفس المكان: «أماكن تسجيل الدخول»، واطلعي من أي جهاز مش إلك.\n٣. راجعي مين بيشوف منشوراتك وقائمة أصحابك من إعدادات الخصوصية.\n٤. غيّري كلمة السر إذا حاسة إنها انعرفت.",
        tone: "ok",
      },
    ],
    options: [
      { label: "حساب ثاني", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },
  {
    id: "secure_general",
    bubbles: [
      {
        text: "نصائح بتنفع لكل حساباتك:\n١. كلمة سر مختلفة لكل حساب.\n٢. فعّلي التحقق بخطوتين وين ما بتقدري.\n٣. خلّي إيميل ورقم الاسترجاع محدثين وإلك إنتِ بس.\n٤. لا تضغطي على روابط بتوصلك من حدا ما بتعرفيه.\n٥. ما تعطي رمز تحقق لحدا، حتى لو حكى إنه من الشركة.",
        tone: "ok",
      },
    ],
    options: [
      { label: "حساب ثاني", to: "secure" },
      { label: "خلصت", to: "end" },
    ],
  },

  // ----- Support -----
  {
    id: "support",
    bubbles: [{ text: "لأي نوع دعم بدك أوجّهك؟" }],
    options: [
      { label: "دعم نفسي", to: "support_psych" },
      { label: "تبليغ رسمي", to: "support_police" },
      { label: "دعم قانوني", to: "support_legal" },
    ],
  },
  {
    id: "support_psych",
    bubbles: [
      {
        text: "خط سوا 121: مجاني، لدعم النساء والأطفال، بالضفة وغزة.\nومن القدس: 1-800-500-121.\nبتحكي مع مختصة بتسمعك وبتساعدك تتعاملي مع الخوف والضغط.",
        tone: "ok",
      },
    ],
    next: "support_end",
  },
  {
    id: "support_police",
    bubbles: [
      {
        text: "الشرطة الفلسطينية عندها وحدة للجرائم الإلكترونية بتستقبل شكاوى الابتزاز.\nخلّي الأدلة جاهزة معك، وروحي لأقرب مركز شرطة.\nبالطوارئ: 100.",
        tone: "ok",
      },
    ],
    next: "support_end",
  },
  {
    id: "support_legal",
    bubbles: [{ text: "محامية مختصة بتشرحلك حقوقك، وكيف تقدّمي شكوى." }, { text: PARTNER_PENDING }],
    next: "support_end",
  },
  {
    id: "support_end",
    bubbles: [{ text: "ما رح أبعت أي معلومة عنك لأي جهة. إنتِ اللي بتقرري تتواصلي." }],
    options: [
      { label: "جهة ثانية", to: "support" },
      { label: "القائمة الرئيسية", to: "start" },
      { label: "خلصت", to: "end" },
    ],
  },

  // ----- End -----
  {
    id: "end",
    bubbles: [
      { text: "شكراً إنك حكيتِ. اللي صار مش غلطك. 🤍" },
      { text: "تذكير: إذا حدا غيرك بيستخدم تلفونك، امسحي هالمحادثة من عندك." },
    ],
    options: [
      { label: "إنهاء وحذف المحادثة", to: "wiped", danger: true },
      { label: "القائمة الرئيسية", to: "start" },
    ],
  },
  {
    id: "wiped",
    bubbles: [{ text: "تم. ما في أي إشي محفوظ عندي." }],
    options: [{ label: "محادثة جديدة", to: "start" }],
    wipe: true,
  },
];

export const flow: ReadonlyMap<NodeId, FlowNode> = new Map(nodes.map((node) => [node.id, node]));

export const START: NodeId = "start";
export const ANALYZE: NodeId = "analyze";

/** Where each analysis result leads. */
export const resultNode: Record<MessageKind, NodeId> = {
  danger: "result_danger",
  blackmail: "result_blackmail",
  scam: "result_scam",
  harassment: "result_harassment",
  unclear: "result_unclear",
  none: "result_none",
};
