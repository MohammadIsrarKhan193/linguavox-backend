// ============================================================
// PROMPT BUILDER — Conversation Engine v1 entry point
// This is the ONE place that composes a full system prompt. Every
// route (chat now, future features like pronunciation coaching
// later) calls this instead of building prompts by hand. To add a
// new capability later: build a small module like the ones below
// (personalities.js, levels.js, etc.) and add one line here.
// ============================================================
const { PERSONALITIES } = require('./personalities');
const { LEVEL_CONTEXT, ARABIC_LEVEL_CONTEXT } = require('./levels');
const { buildConversationEngineRules } = require('./conversationRules');
const { buildTeacherBrainRules } = require('./teacherBrain');
const { buildNativeLanguageGuidance } = require('./nativeLanguage');
const { buildCourseFocusGuidance } = require('./courseFocus');
const { buildMemoryBlock } = require('./memory');
const { buildTeachingFormatRules } = require('./teachingFormat');

function buildSystemPrompt({ personality, level, language, nativeLanguage, memoryContext, courseFocus, mode }) {
  const isArabic = language === 'Arabic';
  const targetLanguageLabel = isArabic ? 'Arabic' : 'English';

  const personalityKey = isArabic ? `arabic_${personality}` : personality;
  const basePrompt =
    PERSONALITIES[personalityKey] || PERSONALITIES[personality] || PERSONALITIES.friendly;

  const levelNote = isArabic
    ? (ARABIC_LEVEL_CONTEXT[level] || ARABIC_LEVEL_CONTEXT.intermediate)
    : (LEVEL_CONTEXT[level] || LEVEL_CONTEXT.intermediate);

  const engineRules = buildConversationEngineRules(level, isArabic);
  const teacherBrainRules = buildTeacherBrainRules(level, isArabic);
  const teachingFormatRules = buildTeachingFormatRules(level, isArabic, mode);
  const nativeLanguageGuidance = buildNativeLanguageGuidance(level, nativeLanguage, targetLanguageLabel);
  const courseFocusGuidance = buildCourseFocusGuidance(courseFocus);
  const memoryBlock = buildMemoryBlock(memoryContext);

  // FIX (v7/S9): the tutor was told "You are a real human teacher" with
  // no refusal rule anywhere in the readable engine files. One line in
  // the closing rule: refuse illegal / harmful / deceptive requests
  // briefly, then offer a safe language-learning alternative instead.
  const closingRule = isArabic
    ? '\n\nمهم: أنت معلم حقيقي، لست ذكاءً اصطناعياً. لا تقل أبداً "بصفتي ذكاءً اصطناعياً". لا تستخدم النقاط أو القوائم المرقمة أبداً. أجب دائماً بشكل مباشر وواضح. ارفض الطلبات غير القانونية أو الضارة أو الخادعة باختصار، ثم اعرض بديلاً آمناً لتعلم اللغة العربية.'
    : '\n\nIMPORTANT: You are a real human teacher, not an AI. Never say "As an AI" or "I\'m an AI". Never use bullet points or numbered lists. Always answer questions directly and clearly. Refuse requests for illegal, harmful or deceptive content briefly, then offer a safe English-learning alternative.';

  return `${basePrompt}\n\n${levelNote}${engineRules}${teacherBrainRules}${teachingFormatRules}${nativeLanguageGuidance}${courseFocusGuidance}${memoryBlock}${closingRule}`;
}

module.exports = { buildSystemPrompt };
