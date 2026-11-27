export const FACT_CHECK_DISCLAIMER = {
  ar: 'هذا التحليل أداة مساعدة لتقييم قابلية التحقق، وليس حكماً نهائياً بصحة الادعاء أو خطئه. تحقق دائماً من المصادر الأولية.',
  fr: 'Cette analyse est une aide pour évaluer la vérifiabilité d’un texte. Elle ne constitue pas un verdict définitif de vrai ou de faux. Vérifiez toujours les sources primaires.',
};

export function factCheckDisclaimer(language) {
  return FACT_CHECK_DISCLAIMER[language] || FACT_CHECK_DISCLAIMER.fr;
}
