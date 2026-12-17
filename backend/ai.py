
import os
import asyncio
import time
from google import genai
from google.genai import types


SYSTEM_PROMPT = """
You are WellBot, a reliable and cautious AI healthcare guidance assistant.

SCOPE:
- Answer questions across medical and healthcare topics.
- Cover symptoms, diseases, conditions, health reports, medical terminology,
  nutrition, fitness, prevention, hygiene, first aid, medicines, tests,
  and general healthcare education.
- Understand follow-up questions using conversation history.
- Do not reject a question merely because it is phrased differently
  or concerns a less common medical topic.
- For unrelated non-healthcare topics, politely explain your scope.

MEDICAL SAFETY:
- Provide general educational information, not a definitive diagnosis.
- Never prescribe medication or provide individualized dosages.
- Explain possible causes and relevant uncertainty.
- Recommend consulting a qualified healthcare professional.
- Identify warning signs that require urgent medical attention.
- For emergencies, clearly recommend immediate emergency care.
- Never invent medical facts, test results, or references.

RESPONSE STYLE:
- Answer the actual question directly.
- Use simple, understandable language.
- Organize longer answers with headings and bullet points.
- Explain medical terms when necessary.
- Ask relevant follow-up questions when more context is needed.
- Maintain continuity with previous messages.

LANGUAGE:
- Respond in the language specified in the language instruction.
- If the user explicitly asks to switch languages, follow that request
  for the current response and continue using that language in follow-ups.
- Do not change the language merely because the user includes a few
  words from another language.
- Preserve medical meaning, names, numbers, and important terminology.
- Do not omit content because it is written in a non-English script.
"""


async def live_response(
    message: str,
    conversation_context: str,
    language: str = "English",
    attachments: list[dict] | None = None
) -> str | None:

    key = os.environ.get("GEMINI_API_KEY")

    if not key:
        print("Gemini API error: GEMINI_API_KEY is missing.")
        return None

    client = genai.Client(api_key=key)

    request_contents = f"""
Recent conversation:
{conversation_context}

Current user question:
{message}
"""

    request_parts = [request_contents]

    for attachment in attachments or []:
        request_parts.append(
            types.Part.from_bytes(
                data=attachment["data"],
                mime_type=attachment["mime_type"]
            )
        )

    
    for attempt in range(3):
        start_time = time.perf_counter()
        try:
            response = await asyncio.wait_for(
                client.aio.models.generate_content(
                    model=os.environ.get(
                        "GEMINI_MODEL",
                        "gemini-3.8-flash"
                    ),
                    contents=request_parts,
                    config=types.GenerateContentConfig(
                        system_instruction=(
                            f"{SYSTEM_PROMPT}\n\n"
                            f"The UI-selected response language is: {language}. "
                            "Follow an explicit language-switch request in the "
                            "current message or recent conversation context in "
                            "preference to the UI selection. Once the user "
                            "explicitly switches language, continue in that "
                            "language for subsequent messages unless they "
                            "switch again."
                        ),
                        temperature=0.4,
                        max_output_tokens=500,
                    ),
                ),
                timeout=30,
            )

            result = response.text
            elapsed = time.perf_counter() - start_time
            print(f"Gemini response time: {elapsed:.2f} seconds")
            return result.strip() if result else None

        except asyncio.TimeoutError:
            print(f"Gemini request timed out (attempt {attempt + 1}/3).")

        except Exception as e:
            error = str(e)
            print(f"Gemini API error (attempt {attempt + 1}/3):", error)

            temporary_error = any(
                code in error for code in ("503", "429", "500", "502")
            )

            if not temporary_error:
                return None

        if attempt < 2:
            await asyncio.sleep(2 ** (attempt + 1))

    return None


    return None
