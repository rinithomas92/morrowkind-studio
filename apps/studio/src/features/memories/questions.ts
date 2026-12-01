import type { Language } from "../../domain/models";

export const memoryQuestions: Record<Language, readonly string[]> = {
  മലയാളം: [
    "ഈ ഓർമ്മ എവിടെ നിന്നാണ് തുടങ്ങുന്നത്?",
    "അന്ന് നിങ്ങളുടെ കൂടെ ആരായിരുന്നു?",
    "ഇന്നും ഓർമ്മയിലുള്ള ചെറിയ കാര്യം എന്താണ്?",
  ],
  English: [
    "Where does this memory begin?",
    "Who was there with you?",
    "What small detail do you still remember?",
  ],
  हिन्दी: [
    "यह याद कहाँ से शुरू होती है?",
    "उस समय आपके साथ कौन था?",
    "कौन-सी छोटी बात आपको आज भी याद है?",
  ],
  मराठी: [
    "ही आठवण कुठून सुरू होते?",
    "त्या वेळी तुमच्यासोबत कोण होते?",
    "कोणती छोटी गोष्ट तुम्हाला आजही आठवते?",
  ],
};
