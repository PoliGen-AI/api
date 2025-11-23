const ALLOWED_DOMAINS = [
  '@sistemapoliedro.com.br',
  '@p4ed.com'
]

const ALLOWED_SPECIFIC_EMAILS = [
  'resendebrasilgui@gmail.com'
]

export function isValidEmailDomain(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false
  }

  const emailLower = email.toLowerCase().trim()
  
  // Check if it's a specific allowed email
  if (ALLOWED_SPECIFIC_EMAILS.includes(emailLower)) {
    return true
  }
  
  // Check if it matches allowed domains
  return ALLOWED_DOMAINS.some(domain => emailLower.endsWith(domain))
}

export function getEmailDomainError(): { error: string; code: string } {
  return {
    error: 'Email domain not allowed. Only emails ending with @sistemapoliedro.com.br or @p4ed.com are permitted.',
    code: 'INVALID_EMAIL_DOMAIN'
  }
}

