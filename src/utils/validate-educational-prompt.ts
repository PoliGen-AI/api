// Keywords that indicate non-educational or artistic content
// Using regex with word boundaries to avoid false matches
const RESTRICTED_PATTERNS = [
  /\bart\b/i,
  /\bartistic\b/i,
  /\bpainting\b/i,
  /\bdrawing\b/i,
  /\billustration\b/i,
  /\bcreative\b/i,
  /\baesthetic\b/i,
  /\bbeautiful\b/i,
  /\bdecorative\b/i,
  /\bornamental\b/i,
  /\bstylized\b/i,
  /\babstract\s+art\b/i,
  /\bportrait\b/i,
  /\blandscape\b/i,
  /\bfantasy\b/i,
  /\bfictional\b/i,
  /\bcharacter\b/i,
  /\bstory\b/i,
  /\bnarrative\b/i,
  /\bscene\b/i,
  /\bcartoon\b/i,
  /\bcomic\b/i,
  /\bmanga\b/i,
  /\banime\b/i,
  /\bsketch\b/i,
  /\bartwork\b/i,
  /\bmasterpiece\b/i
]

export function isEducationalPrompt(prompt: string): { valid: boolean; reason?: string } {
  if (!prompt || prompt.trim().length === 0) {
    return { valid: false, reason: 'Prompt cannot be empty' }
  }

  // Check for restricted keywords using word boundaries to avoid false matches
  const hasRestrictedKeyword = RESTRICTED_PATTERNS.some(pattern => 
    pattern.test(prompt)
  )

  if (hasRestrictedKeyword) {
    return { 
      valid: false, 
      reason: 'Prompt contains restricted keywords. Only educational content for math, chemistry, and physics is allowed. No artistic or decorative elements.' 
    }
  }

  // Allow all prompts that don't contain restricted keywords
  // The prompt enhancement will ensure educational context is added
  return { valid: true }
}

export function enhanceEducationalPrompt(prompt: string): string {
  // Add educational context and restrictions to the prompt
  const educationalPrefix = 'Educational diagram for learning: '
  const restrictions = 'Minimal, clear, educational illustration. No artistic elements, just the essential visual information needed to understand the concept.'
  
  return `${educationalPrefix}${prompt.trim()}. ${restrictions}`
}

export function getPromptValidationError(reason: string): { error: string; code: string } {
  return {
    error: reason,
    code: 'INVALID_PROMPT'
  }
}

