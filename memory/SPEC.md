# WellBot living spec

WellBot is a medical guidance chatbot with a premium healthcare workspace. It supports cookie-based JWT auth, MongoDB-persisted users and owned conversations, medical-only validation, urgent symptom guidance, and live AI responses through the Emergent LLM integration when configured. If the model is unavailable, the UI labels responses as Demo fallback mode and uses category-aware safety copy; this is not clinically validated.

## Data model
- `users`: id, name, email, bcrypt password hash, avatar, created_at, embedded settings
- `conversations`: id, user_id, title, created_at, updated_at, embedded user/assistant messages
- Messages include id, role, content, created_at, fallback and urgent flags

## Key flows
- Landing → register/login → protected chat workspace
- New chat creates an owned Mongo conversation; sending persists both messages
- Medical questions are answered with live AI or labeled fallback; unrelated requests receive the strict refusal
- Emergency keywords produce immediate emergency-services guidance
- Conversation history can be searched, selected, renamed, or deleted
- Theme and language settings persist per user; browser voice and attachment previews degrade gracefully

## Auth
JWT is stored in an httpOnly `wellbot_session` cookie. No seeded accounts exist. New users register in the UI.

## Known implementation boundaries
- Uploads are validated and previewed client-side but are not yet persisted to secure object storage.
- Voice uses browser Web Speech APIs where supported and browser speech synthesis for replies.
- The AI integration is LIVE when the configured model responds; otherwise responses are explicitly DEMO FALLBACK.